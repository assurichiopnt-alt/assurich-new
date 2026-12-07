<?php

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/drive.php';

function sync_write_index($path, $index)
{
    $encoded = json_encode($index, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if ($encoded === false) {
        throw new RuntimeException('Could not encode the Drive catalogue index.');
    }

    $temporaryPath = $path . '.tmp';
    $written = file_put_contents($temporaryPath, $encoded, LOCK_EX);
    if ($written !== strlen($encoded)) {
        @unlink($temporaryPath);
        throw new RuntimeException('Could not write the Drive catalogue index.');
    }
    @chmod($temporaryPath, 0600);
    if (!rename($temporaryPath, $path)) {
        @unlink($temporaryPath);
        throw new RuntimeException('Could not replace the Drive catalogue index.');
    }
    @chmod($path, 0600);
}

try {
    $config = assurich_config();
    if (empty($config['google_service_account']) || !is_array($config['google_service_account'])) {
        throw new RuntimeException('Google service account credentials are not configured.');
    }
    if (!is_dir($config['data_dir']) && !mkdir($config['data_dir'], 0700, true) && !is_dir($config['data_dir'])) {
        throw new RuntimeException('Could not create the private AI data directory.');
    }

    $lockPath = rtrim($config['data_dir'], DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'sync.lock';
    $lock = fopen($lockPath, 'c');
    if ($lock === false || !flock($lock, LOCK_EX | LOCK_NB)) {
        if ($lock !== false) {
            fclose($lock);
        }
        throw new RuntimeException('Another catalogue sync is already running.');
    }
    @chmod($lockPath, 0600);

    $indexPath = rtrim($config['data_dir'], DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR . 'drive-index.json';
    $oldIndex = array();
    if (is_file($indexPath)) {
        if (filesize($indexPath) > 25000000) {
            throw new RuntimeException('The existing catalogue index is larger than 25 MB; move it aside before syncing.');
        }
        $existing = json_decode(file_get_contents($indexPath), true);
        if (is_array($existing) && isset($existing['files']) && is_array($existing['files'])) {
            foreach ($existing['files'] as $oldFile) {
                if (isset($oldFile['id'])) {
                    $oldIndex[$oldFile['id']] = $oldFile;
                }
            }
        }
    }

    $accessToken = drive_access_token($config['google_service_account']);
    $files = drive_index_files($config['drive_folder_ids'], $accessToken);
    $indexedFiles = array();
    $warnings = array();
    $indexedTextCount = 0;
    $attachmentCount = 0;
    $indexedTextBytes = 0;

    foreach ($files as $file) {
        $fileId = $file['id'];
        $cached = isset($oldIndex[$fileId]) ? $oldIndex[$fileId] : null;
        $unchanged = is_array($cached)
            && isset($cached['modifiedTime'], $file['modifiedTime'])
            && $cached['modifiedTime'] === $file['modifiedTime']
            && isset($cached['mimeType'], $cached['text'])
            && $cached['mimeType'] === $file['mimeType'];

        if ($unchanged) {
            $entry = $cached;
            $entry['name'] = $file['name'];
            $entry['path'] = $file['path'];
            $entry['webViewLink'] = isset($file['webViewLink']) ? $file['webViewLink'] : '';
            $entry['description'] = isset($file['description']) ? $file['description'] : '';
        } else {
            $entry = $file;
            $entry['text'] = '';
            try {
                $extracted = drive_extract_file($file, $accessToken);
                $entry['text'] = isset($extracted['text']) ? trim($extracted['text']) : '';
                if (!empty($extracted['attachment_mime'])) {
                    $entry['attachment_mime'] = $extracted['attachment_mime'];
                } else {
                    unset($entry['attachment_mime']);
                }
                if (!empty($extracted['unsupported'])) {
                    $warnings[] = $file['path'] . ': unsupported file type ' . $file['mimeType'] . '.';
                }
            } catch (Throwable $error) {
                $warnings[] = $file['path'] . ': ' . $error->getMessage();
                unset($entry['attachment_mime']);
                $entry['text'] = '';
            }
        }

        $textBytes = strlen($entry['text']);
        if ($indexedTextBytes + $textBytes > 20000000 && $textBytes > 0) {
            $warnings[] = $file['path'] . ': omitted because the 20 MB total text-index limit was reached.';
            $entry['text'] = '';
            unset($entry['attachment_mime']);
            $textBytes = 0;
        }
        $indexedTextBytes += $textBytes;
        if ($entry['text'] !== '') {
            $indexedTextCount++;
        }
        if (!empty($entry['attachment_mime'])) {
            $attachmentCount++;
        }
        unset($entry['shortcutDetails'], $entry['_score']);
        $indexedFiles[] = $entry;
    }

    $index = array(
        'version' => 1,
        'synced_at' => gmdate('c'),
        'files' => $indexedFiles
    );
    sync_write_index($indexPath, $index);

    echo json_encode(array(
        'ok' => true,
        'synced_at' => $index['synced_at'],
        'file_count' => count($indexedFiles),
        'text_indexed_count' => $indexedTextCount,
        'attachment_count' => $attachmentCount,
        'warning_count' => count($warnings),
        'warnings' => $warnings
    ), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . PHP_EOL;

    flock($lock, LOCK_UN);
    fclose($lock);
} catch (Throwable $error) {
    error_log('ASSURICH Drive catalogue sync failed: ' . $error->getMessage());
    fwrite(STDERR, 'Drive catalogue sync failed: ' . $error->getMessage() . PHP_EOL);
    exit(1);
}
