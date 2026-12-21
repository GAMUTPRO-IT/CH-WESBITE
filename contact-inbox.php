<?php
// Copies from the website, not signed Web3Forms receipts. Never trust visitor fields.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');
function finish($status, $result = []) {
    http_response_code($status);
    echo json_encode($result);
    exit;
}
function storageDir() {
    $root = realpath($_SERVER['DOCUMENT_ROOT']);
    $home = dirname(__DIR__, 2);
    if (!$root || basename(dirname(__DIR__)) !== 'public_html' || strpos($home, $root) === 0) finish(503);
    $dir = $home . '/.childrenhome-inbox';
    umask(0077);
    if (!is_dir($dir) && !mkdir($dir, 0700) && !is_dir($dir)) finish(503);
    if (is_link($dir) || !is_writable($dir) || (fileperms($dir) & 0077)) finish(503);
    return $dir;
}
function requireTeam($jwt) {
    if (!is_string($jwt) || !preg_match('/^[\w-]+\.[\w-]+\.[\w-]+$/D', $jwt)) finish(401);
    $cfg = file_get_contents(__DIR__ . '/supabase-config.js');
    if (!preg_match("~url:\s*['\"](https://[a-z0-9-]+\.supabase\.co)['\"]~", $cfg, $url)
        || !preg_match("~key:\s*['\"]([\w.-]+)['\"]~", $cfg, $key)) finish(503);
    // Supabase checks the signature, expiry and current user's team membership.
    $c = curl_init($url[1] . '/rest/v1/rpc/ch_my_role');
    curl_setopt_array($c, [
        CURLOPT_POSTFIELDS => '{}', CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 10,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'apikey: '.$key[1], 'Authorization: Bearer '.$jwt]
    ]);
    $role = json_decode(curl_exec($c), true);
    $code = curl_getinfo($c, CURLINFO_HTTP_CODE);
    curl_close($c);
    if (!$code || $code >= 500 || $code === 404) finish(503);
    if ($code !== 200 || !in_array($role, ['admin','staff'], true)) finish(403);
}
if (!function_exists('curl_init')) finish(503);
$dir = storageDir();
if ($_SERVER['REQUEST_METHOD'] === 'GET') finish(200, ['ready'=>true]);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') finish(405);
if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) finish(415);
$data = json_decode(file_get_contents('php://input', false, null, 0, 16385), true);
if (!is_array($data)) finish(400);
$file = $dir.'/contact.jsonl';
if (isset($data['read'])) {
    requireTeam($data['read']);
    $rows = [];
    if (file_exists($file)) {
        $f = fopen($file, 'rb');
        if (!$f || !flock($f, LOCK_SH)) finish(503);
        while (($line = fgets($f)) !== false) {
            $row = json_decode($line, true);
            if ($row) $rows[] = $row;
        }
        fclose($f);
    }
    finish(200, ['rows'=>array_reverse($rows)]);
}
if (($_SERVER['HTTP_ORIGIN'] ?? '') !== ('https://'.$_SERVER['HTTP_HOST'])) finish(403);
$fields = [];
foreach (['name'=>160,'email'=>254,'phone'=>45,'enquiry_type'=>48,'reply_method'=>12,'message'=>4000,'consent'=>3] as $key=>$max) {
    $v = $data[$key] ?? '';
    if (!is_string($v) || strlen($v)>$max || ($key !== 'phone' && trim($v)==='')) finish(422);
    $fields[$key] = trim($v);
}
if (!filter_var($fields['email'], FILTER_VALIDATE_EMAIL) || $fields['consent'] !== 'Yes'
    || !in_array($fields['enquiry_type'], ['Sponsor a child','Volunteer','Partner with us','Seek help','General question','Give Hope','Schedule a visit'], true)
    || !in_array($fields['reply_method'], ['Email','Phone','WhatsApp'], true)
    || ($fields['reply_method'] !== 'Email' && !$fields['phone'])) finish(422);
// Keep only short-lived, network hashes for throttling and retry protection.
$lock = fopen($dir.'/limits', 'c+');
if (!$lock || !flock($lock, LOCK_EX)) finish(503);
$now = time();
$limits = json_decode(stream_get_contents($lock), true) ?: [];
$limits = array_filter($limits, function($v) use ($now) { return $v[0] > $now; });
$ip = hash('sha256', date('YmdH').$_SERVER['REMOTE_ADDR']. $dir);
$id = hash('sha256', json_encode($fields));
if (isset($limits[$id])) finish(200, ['saved'=>true]);
if (($limits[$ip][1] ?? 0) >= 12 || count($limits)>1000) finish(429);
$limits[$ip] = [$limits[$ip][0] ?? $now+3600, ($limits[$ip][1] ?? 0)+1];
$limits[$id] = [$now+180,1];
$line = json_encode(array_merge([gmdate('Y-m-d\TH:i:s\Z')], array_values($fields)))."\n";
if (file_put_contents($file, $line, FILE_APPEND | LOCK_EX) !== strlen($line)) finish(503);
rewind($lock);
ftruncate($lock, 0);
fwrite($lock, json_encode($limits));
fclose($lock);
finish(201, ['saved'=>true]);
