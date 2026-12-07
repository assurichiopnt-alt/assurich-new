<?php

function assurich_config()
{
    $config = array(
        'drive_folder_ids' => array(
            '1Gs47EZgc3LRr6kfwJsldJdI4WgWtV0O2',
            '10ehmw57yzizzS7UfyH_N079vYrzKf4Kw'
        ),
        'data_dir' => dirname(__DIR__, 2)
            . DIRECTORY_SEPARATOR . 'private'
            . DIRECTORY_SEPARATOR . 'assurich-ai-data',
        'anthropic_api_key' => getenv('ANTHROPIC_API_KEY') ?: '',
        'anthropic_model' => getenv('ANTHROPIC_MODEL') ?: 'claude-haiku-5-5',
        'google_service_account' => null
    );

    $configPath = trim((string)getenv('ASSURICH_AI_CONFIG_FILE'));
    if ($configPath === '') {
        $configPath = dirname(__DIR__, 2)
            . DIRECTORY_SEPARATOR . 'private'
            . DIRECTORY_SEPARATOR . 'assurich-ai-config.php';
    }

    if (is_file($configPath)) {
        $privateConfig = require $configPath;
        if (!is_array($privateConfig)) {
            throw new RuntimeException('The private AI configuration file must return an array.');
        }
        $config = array_merge($config, $privateConfig);
    }

    $inlineServiceAccount = getenv('GOOGLE_SERVICE_ACCOUNT_JSON');
    if ($inlineServiceAccount !== false && $inlineServiceAccount !== '') {
        $serviceAccount = json_decode($inlineServiceAccount, true);
        if (!is_array($serviceAccount)) {
            throw new RuntimeException('GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON.');
        }
        $config['google_service_account'] = $serviceAccount;
    }
    if (getenv('ANTHROPIC_API_KEY') !== false && getenv('ANTHROPIC_API_KEY') !== '') {
        $config['anthropic_api_key'] = getenv('ANTHROPIC_API_KEY');
    }
    if (getenv('ANTHROPIC_MODEL') !== false && getenv('ANTHROPIC_MODEL') !== '') {
        $config['anthropic_model'] = getenv('ANTHROPIC_MODEL');
    }

    if (!isset($config['drive_folder_ids']) || !is_array($config['drive_folder_ids'])) {
        throw new RuntimeException('Configure the Google Drive folder IDs as an array.');
    }
    foreach ($config['drive_folder_ids'] as $folderId) {
        if (!is_string($folderId) || !preg_match('/^[a-zA-Z0-9_-]{10,200}$/', $folderId)) {
            throw new RuntimeException('A Google Drive folder ID is invalid.');
        }
    }
    if (!isset($config['data_dir']) || !is_string($config['data_dir']) || trim($config['data_dir']) === '') {
        throw new RuntimeException('Configure a private data directory outside the web root.');
    }

    return $config;
}
