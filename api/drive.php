<?php

function drive_base64url($value)
{
    return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
}

function drive_access_token($serviceAccount)
{
    if (!is_array($serviceAccount)
        || empty($serviceAccount['client_email'])
        || empty($serviceAccount['private_key'])) {
        throw new RuntimeException('Google service account credentials are not configured.');
    }
    if (!function_exists('openssl_sign') || !function_exists('curl_init')) {
        throw new RuntimeException('Google Drive sync requires PHP OpenSSL and cURL.');
    }

    $now = time();
    $header = drive_base64url(json_encode(array('alg' => 'RS256', 'typ' => 'JWT')));
    $claim = drive_base64url(json_encode(array(
        'iss' => $serviceAccount['client_email'],
        'scope' => 'https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/spreadsheets.readonly',
        'aud' => 'https://oauth2.googleapis.com/token',
        'iat' => $now,
        'exp' => $now + 3600
    )));
    $unsignedToken = $header . '.' . $claim;
    $signed = openssl_sign($unsignedToken, $signature, $serviceAccount['private_key'], OPENSSL_ALGO_SHA256);
    if (!$signed) {
        throw new RuntimeException('Could not sign the Google service account token.');
    }

    $curl = curl_init('https://oauth2.googleapis.com/token');
    if ($curl === false) {
        throw new RuntimeException('Could not initialize Google authentication.');
    }
    curl_setopt_array($curl, array(
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_HTTPHEADER => array('content-type: application/x-www-form-urlencoded'),
        CURLOPT_POSTFIELDS => http_build_query(array(
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion' => $unsignedToken . '.' . drive_base64url($signature)
        ))
    ));
    $body = curl_exec($curl);
    $status = (int)curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $error = $body === false ? curl_error($curl) : '';
    curl_close($curl);

    if ($body === false) {
        throw new RuntimeException('Google authentication request failed: ' . $error);
    }
    $response = json_decode($body, true);
    if ($status < 200 || $status >= 300 || !is_array($response) || empty($response['access_token'])) {
        throw new RuntimeException('Google authentication was rejected (HTTP ' . $status . ').');
    }

    return $response['access_token'];
}

function drive_http($url, $accessToken, $accept)
{
    $curl = curl_init($url);
    if ($curl === false) {
        throw new RuntimeException('Could not initialize a Google Drive request.');
    }
    curl_setopt_array($curl, array(
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 8,
        CURLOPT_TIMEOUT => 30,
        CURLOPT_HTTPHEADER => array(
            'Authorization: Bearer ' . $accessToken,
            'Accept: ' . $accept
        )
    ));
    $body = curl_exec($curl);
    $status = (int)curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $error = $body === false ? curl_error($curl) : '';
    curl_close($curl);

    if ($body === false) {
        throw new RuntimeException('Google Drive request failed: ' . $error);
    }
    if ($status < 200 || $status >= 300) {
        throw new RuntimeException('Google Drive returned HTTP ' . $status . '.');
    }
    return $body;
}

function drive_list_children($folderId, $accessToken)
{
    $files = array();
    $pageToken = null;
    do {
        $query = "'" . $folderId . "' in parents and trashed = false";
        $params = array(
            'q' => $query,
            'pageSize' => 1000,
            'orderBy' => 'name',
            'supportsAllDrives' => 'true',
            'includeItemsFromAllDrives' => 'true',
            'fields' => 'nextPageToken,files(id,name,mimeType,modifiedTime,size,webViewLink,description,shortcutDetails)'
        );
        if ($pageToken !== null) {
            $params['pageToken'] = $pageToken;
        }
        $url = 'https://www.googleapis.com/drive/v3/files?' . http_build_query($params);
        $response = json_decode(drive_http($url, $accessToken, 'application/json'), true);
        if (!is_array($response) || !isset($response['files']) || !is_array($response['files'])) {
            throw new RuntimeException('Google Drive returned an invalid folder listing.');
        }
        foreach ($response['files'] as $file) {
            $files[] = $file;
        }
        $pageToken = isset($response['nextPageToken']) ? $response['nextPageToken'] : null;
        if ($pageToken !== null && count($files) >= 2000) {
            throw new RuntimeException('A Drive folder contains more than 2000 direct children.');
        }
    } while ($pageToken !== null && count($files) < 2000);

    return $files;
}

function drive_download($fileId, $accessToken)
{
    $url = 'https://www.googleapis.com/drive/v3/files/'
        . rawurlencode($fileId) . '?alt=media';
    return drive_http($url, $accessToken, '*/*');
}

function drive_export($fileId, $mimeType, $accessToken)
{
    $url = 'https://www.googleapis.com/drive/v3/files/'
        . rawurlencode($fileId) . '/export?mimeType=' . rawurlencode($mimeType);
    return drive_http($url, $accessToken, $mimeType);
}

function drive_google_sheet_text($fileId, $accessToken)
{
    $metadataUrl = 'https://sheets.googleapis.com/v4/spreadsheets/'
        . rawurlencode($fileId) . '?fields=sheets.properties(title,index)';
    $metadata = json_decode(drive_http($metadataUrl, $accessToken, 'application/json'), true);
    if (!is_array($metadata) || !isset($metadata['sheets']) || !is_array($metadata['sheets'])) {
        throw new RuntimeException('Google Sheets returned invalid worksheet metadata.');
    }

    $ranges = array();
    $titles = array();
    foreach (array_slice($metadata['sheets'], 0, 20) as $sheet) {
        if (!isset($sheet['properties']['title']) || !is_string($sheet['properties']['title'])) {
            continue;
        }
        $title = $sheet['properties']['title'];
        $quotedTitle = "'" . str_replace("'", "''", $title) . "'!A1:AZ2000";
        $ranges[] = 'ranges=' . rawurlencode($quotedTitle);
        $titles[] = $title;
    }
    if (count($ranges) === 0) {
        return '';
    }

    $url = 'https://sheets.googleapis.com/v4/spreadsheets/'
        . rawurlencode($fileId) . '/values:batchGet?'
        . implode('&', $ranges) . '&majorDimension=ROWS&valueRenderOption=FORMATTED_VALUE';
    $response = json_decode(drive_http($url, $accessToken, 'application/json'), true);
    if (!is_array($response) || !isset($response['valueRanges']) || !is_array($response['valueRanges'])) {
        throw new RuntimeException('Google Sheets returned invalid worksheet data.');
    }

    $text = array();
    foreach ($response['valueRanges'] as $index => $range) {
        $title = isset($titles[$index]) ? $titles[$index] : 'Sheet';
        $text[] = 'Worksheet: ' . $title;
        if (!isset($range['values']) || !is_array($range['values'])) {
            continue;
        }
        foreach ($range['values'] as $row) {
            if (!is_array($row)) {
                continue;
            }
            $cells = array();
            foreach ($row as $cell) {
                if (is_scalar($cell)) {
                    $cells[] = (string)$cell;
                }
            }
            $text[] = implode("\t", $cells);
        }
    }

    return implode("\n", $text);
}

function drive_zip_text($contents, $mimeType)
{
    if (!class_exists('ZipArchive') || !class_exists('DOMDocument')) {
        throw new RuntimeException('Office file extraction requires PHP ZipArchive and DOM extensions.');
    }
    $temporaryPath = tempnam(sys_get_temp_dir(), 'assurich-office-');
    if ($temporaryPath === false || file_put_contents($temporaryPath, $contents, LOCK_EX) !== strlen($contents)) {
        if ($temporaryPath !== false) {
            @unlink($temporaryPath);
        }
        throw new RuntimeException('Could not prepare the Office document for extraction.');
    }
    @chmod($temporaryPath, 0600);
    $zip = new ZipArchive();
    if ($zip->open($temporaryPath) !== true) {
        @unlink($temporaryPath);
        throw new RuntimeException('Could not open the Office document.');
    }
    $totalSize = 0;
    for ($i = 0; $i < $zip->numFiles; $i++) {
        $stat = $zip->statIndex($i);
        $totalSize += isset($stat['size']) ? (int)$stat['size'] : 0;
        if ($totalSize > 30000000) {
            $zip->close();
            @unlink($temporaryPath);
            throw new RuntimeException('The uncompressed Office document is too large to index.');
        }
    }

    $parts = array();
    if ($mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        $xml = $zip->getFromName('word/document.xml');
        if ($xml !== false) {
            $parts = drive_xml_text($xml, 't');
        }
    } elseif ($mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
        $slides = array();
        for ($i = 0; $i < $zip->numFiles; $i++) {
            $name = $zip->getNameIndex($i);
            if (preg_match('~^ppt/slides/slide[0-9]+\.xml$~', $name)) {
                $slides[] = $name;
            }
        }
        usort($slides, function ($left, $right) {
            preg_match('/slide([0-9]+)/', $left, $a);
            preg_match('/slide([0-9]+)/', $right, $b);
            return (int)$a[1] - (int)$b[1];
        });
        foreach ($slides as $slide) {
            $xml = $zip->getFromName($slide);
            if ($xml !== false) {
                $parts = array_merge($parts, drive_xml_text($xml, 't'));
            }
        }
    } elseif ($mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
        $parts = drive_xlsx_text($zip);
    }
    $zip->close();
    @unlink($temporaryPath);

    return implode("\n", $parts);
}

function drive_xml_text($xml, $elementName)
{
    $document = new DOMDocument();
    if (!$document->loadXML($xml, LIBXML_NONET | LIBXML_NOBLANKS)) {
        return array();
    }
    $xpath = new DOMXPath($document);
    $nodes = $xpath->query('//*[local-name()="' . $elementName . '"]');
    $parts = array();
    foreach ($nodes as $node) {
        $value = trim($node->textContent);
        if ($value !== '') {
            $parts[] = $value;
        }
    }
    return $parts;
}

function drive_xlsx_text($zip)
{
    $sharedStrings = array();
    $sharedXml = $zip->getFromName('xl/sharedStrings.xml');
    if ($sharedXml !== false) {
        $sharedStrings = drive_xml_text($sharedXml, 't');
    }
    $workbookXml = $zip->getFromName('xl/workbook.xml');
    $relationshipsXml = $zip->getFromName('xl/_rels/workbook.xml.rels');
    if ($workbookXml === false || $relationshipsXml === false) {
        return array();
    }
    $workbook = new DOMDocument();
    $relationships = new DOMDocument();
    if (!$workbook->loadXML($workbookXml, LIBXML_NONET | LIBXML_NOBLANKS)
        || !$relationships->loadXML($relationshipsXml, LIBXML_NONET | LIBXML_NOBLANKS)) {
        return array();
    }

    $relationshipMap = array();
    $relXpath = new DOMXPath($relationships);
    foreach ($relXpath->query('//*[local-name()="Relationship"]') as $relationship) {
        $relationshipMap[$relationship->getAttribute('Id')] = $relationship->getAttribute('Target');
    }
    $bookXpath = new DOMXPath($workbook);
    $parts = array();
    foreach ($bookXpath->query('//*[local-name()="sheet"]') as $sheet) {
        $title = $sheet->getAttribute('name');
        $relationshipId = $sheet->getAttributeNS(
            'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
            'id'
        );
        if (!isset($relationshipMap[$relationshipId])) {
            continue;
        }
        $target = ltrim($relationshipMap[$relationshipId], '/');
        $sheetPath = strpos($target, 'xl/') === 0 ? $target : 'xl/' . $target;
        $sheetXml = $zip->getFromName($sheetPath);
        if ($sheetXml === false) {
            continue;
        }
        $sheetDoc = new DOMDocument();
        if (!$sheetDoc->loadXML($sheetXml, LIBXML_NONET | LIBXML_NOBLANKS)) {
            continue;
        }
        $parts[] = 'Worksheet: ' . $title;
        $sheetXpath = new DOMXPath($sheetDoc);
        foreach ($sheetXpath->query('//*[local-name()="row"]') as $row) {
            $cells = array();
            foreach ($sheetXpath->query('./*[local-name()="c"]', $row) as $cell) {
                $valueNode = $sheetXpath->query('./*[local-name()="v"]', $cell)->item(0);
                $value = $valueNode ? $valueNode->textContent : '';
                if ($cell->getAttribute('t') === 's' && isset($sharedStrings[(int)$value])) {
                    $value = $sharedStrings[(int)$value];
                } elseif ($cell->getAttribute('t') === 'inlineStr') {
                    $value = implode('', drive_xml_text($cell->C14N(), 't'));
                }
                $cells[] = trim($value);
            }
            $parts[] = implode("\t", $cells);
        }
    }
    return $parts;
}

function drive_index_files($folderIds, $accessToken)
{
    $queue = array();
    foreach ($folderIds as $folderId) {
        $queue[] = array('id' => $folderId, 'path' => '');
    }
    $files = array();
    $visitedFolders = array();
    while (count($queue) > 0) {
        $folder = array_shift($queue);
        if (isset($visitedFolders[$folder['id']])) {
            continue;
        }
        $visitedFolders[$folder['id']] = true;
        foreach (drive_list_children($folder['id'], $accessToken) as $file) {
            if (!isset($file['id'], $file['name'], $file['mimeType'])) {
                continue;
            }
            $file['path'] = $folder['path'] === '' ? $file['name'] : $folder['path'] . ' / ' . $file['name'];
            if ($file['mimeType'] === 'application/vnd.google-apps.folder') {
                $queue[] = array('id' => $file['id'], 'path' => $file['path']);
                continue;
            }
            if ($file['mimeType'] === 'application/vnd.google-apps.shortcut') {
                continue;
            }
            $files[$file['id']] = $file;
            if (count($files) > 1000) {
                throw new RuntimeException('Drive folders contain more than 1000 files. Split the catalog or reduce its size before syncing.');
            }
        }
    }
    return array_values($files);
}

function drive_extract_file($file, $accessToken)
{
    $mimeType = $file['mimeType'];
    if (strpos($mimeType, 'application/vnd.google-apps.') === 0) {
        if ($mimeType === 'application/vnd.google-apps.document') {
            return array('text' => drive_export($file['id'], 'text/plain', $accessToken));
        }
        if ($mimeType === 'application/vnd.google-apps.spreadsheet') {
            return array('text' => drive_google_sheet_text($file['id'], $accessToken));
        }
        if ($mimeType === 'application/vnd.google-apps.presentation') {
            return array('text' => drive_export($file['id'], 'text/plain', $accessToken));
        }
        return array('text' => '', 'unsupported' => true);
    }

    $size = isset($file['size']) ? (int)$file['size'] : 0;
    if ($size > 12000000) {
        throw new RuntimeException('File exceeds the 12 MB indexing limit.');
    }
    if ($mimeType === 'application/pdf') {
        return array('text' => '', 'attachment_mime' => 'application/pdf');
    }
    if (strpos($mimeType, 'image/') === 0) {
        if (!in_array($mimeType, array('image/jpeg', 'image/png', 'image/gif', 'image/webp'), true)) {
            return array('text' => '', 'unsupported' => true);
        }
        return array('text' => '', 'attachment_mime' => $mimeType);
    }
    $officeMimes = array(
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    );
    if (in_array($mimeType, $officeMimes, true)) {
        return array('text' => drive_zip_text(drive_download($file['id'], $accessToken), $mimeType));
    }
    if (in_array($mimeType, array('text/plain', 'text/csv', 'text/markdown'), true)) {
        return array('text' => drive_download($file['id'], $accessToken));
    }
    return array('text' => '', 'unsupported' => true);
}

function drive_find_relevant_files($question, $index, $maxFiles)
{
    if (!isset($index['files']) || !is_array($index['files'])) {
        return array();
    }
    $normalizedQuestion = function_exists('mb_strtolower') ? mb_strtolower($question, 'UTF-8') : strtolower($question);
    $tokens = preg_split('/[^\p{L}\p{N}]+/u', $normalizedQuestion, -1, PREG_SPLIT_NO_EMPTY);
    if (!is_array($tokens)) {
        $tokens = array($normalizedQuestion);
    }
    $tokens = array_values(array_filter($tokens, function ($token) {
        return strlen($token) >= 2;
    }));

    $scored = array();
    foreach ($index['files'] as $file) {
        $haystack = implode(' ', array(
            isset($file['name']) ? $file['name'] : '',
            isset($file['path']) ? $file['path'] : '',
            isset($file['description']) ? $file['description'] : '',
            isset($file['text']) ? $file['text'] : ''
        ));
        $normalizedHaystack = function_exists('mb_strtolower') ? mb_strtolower($haystack, 'UTF-8') : strtolower($haystack);
        $score = 0;
        foreach ($tokens as $token) {
            if (strpos($normalizedHaystack, $token) !== false) {
                $score += min(3, substr_count($normalizedHaystack, $token));
                if (isset($file['name']) && stripos($file['name'], $token) !== false) {
                    $score += 5;
                }
            }
        }
        if ($score > 0) {
            $file['_score'] = $score;
            $scored[] = $file;
        }
    }
    usort($scored, function ($left, $right) {
        return $right['_score'] - $left['_score'];
    });

    return array_slice($scored, 0, $maxFiles);
}

function drive_search_fulltext_attachments($question, $accessToken, $index)
{
    if (!isset($index['files']) || !is_array($index['files'])) {
        return array();
    }

    $tokens = preg_split(
        '/[^\p{L}\p{N}]+/u',
        function_exists('mb_strtolower') ? mb_strtolower($question, 'UTF-8') : strtolower($question),
        -1,
        PREG_SPLIT_NO_EMPTY
    );
    if (!is_array($tokens)) {
        return array();
    }
    $terms = array();
    foreach ($tokens as $token) {
        if (strlen($token) >= 3 && !in_array($token, $terms, true)) {
            $terms[] = $token;
        }
        if (count($terms) >= 8) {
            break;
        }
    }
    if (count($terms) === 0) {
        return array();
    }

    $knownAttachments = array();
    foreach ($index['files'] as $file) {
        if (isset($file['id']) && !empty($file['attachment_mime'])) {
            $knownAttachments[$file['id']] = $file;
        }
    }
    if (count($knownAttachments) === 0) {
        return array();
    }

    $conditions = array();
    foreach ($terms as $term) {
        $escapedTerm = str_replace(array('\\', "'"), array('\\\\', "\\'"), $term);
        $conditions[] = "fullText contains '" . $escapedTerm . "'";
    }
    $params = array(
        'q' => 'trashed = false and (' . implode(' or ', $conditions) . ')',
        'pageSize' => 100,
        'orderBy' => 'name',
        'supportsAllDrives' => 'true',
        'includeItemsFromAllDrives' => 'true',
        'fields' => 'files(id,name,mimeType,modifiedTime,size,webViewLink,description)'
    );
    $url = 'https://www.googleapis.com/drive/v3/files?' . http_build_query($params);
    $response = json_decode(drive_http($url, $accessToken, 'application/json'), true);
    if (!is_array($response) || !isset($response['files']) || !is_array($response['files'])) {
        throw new RuntimeException('Google Drive returned invalid full-text search results.');
    }

    $matches = array();
    foreach ($response['files'] as $match) {
        if (!isset($match['id']) || !isset($knownAttachments[$match['id']])) {
            continue;
        }
        $file = $knownAttachments[$match['id']];
        $file['webViewLink'] = isset($match['webViewLink']) ? $match['webViewLink'] : '';
        $file['size'] = isset($match['size']) ? $match['size'] : (isset($file['size']) ? $file['size'] : 0);
        $file['_score'] = 1;
        foreach ($terms as $term) {
            if (isset($file['name']) && stripos($file['name'], $term) !== false) {
                $file['_score'] += 5;
            }
        }
        $matches[] = $file;
    }
    usort($matches, function ($left, $right) {
        return $right['_score'] - $left['_score'];
    });

    return array_slice($matches, 0, 4);
}
