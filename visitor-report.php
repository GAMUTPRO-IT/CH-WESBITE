<?php
// Daily totals only. Store outside public_html.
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
    $public = basename(__DIR__) === 'public_html' ? __DIR__ : dirname(__DIR__);
    if (!$root || basename($public) !== 'public_html') finish(503);
    $home = dirname($public);
    if ($home === $root || strpos($home, $root . DIRECTORY_SEPARATOR) === 0) finish(503);
    $dir = $home . '/.childrenhome-analytics';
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
    if ($code !== 200 || $role !== 'admin') finish(403);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') finish(405);
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin') finish(403);
if (explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0] !== 'application/json') finish(415);
$x = json_decode(file_get_contents('php://input', false, null, 0, 8193),true);
if (!is_array($x)) finish(400);
$report = isset($x['report']);
if ($report) {
    if (!function_exists('curl_init')) finish(503);
    requireTeam($x['report']);
} else {
    if (count($x)!==4 || !in_array($x['page']??null,['home','care','stories','moments','faq','involved'],true)) finish(400);
    foreach (['views'=>1,'clicks'=>100,'ms'=>60000] as $k=>$max)
        if (!is_int($x[$k]??null) || $x[$k]<0 || $x[$k]>$max) finish(400);
}
$path=storageDir().'/daily.json';
$lock=fopen($path.'.lock','c');
if (!$lock || !flock($lock, $report ? LOCK_SH : LOCK_EX)) finish(503);
$all=is_file($path)?json_decode(file_get_contents($path),true):[];
if (!is_array($all)) finish(503);
$now=new DateTimeImmutable('today',new DateTimeZone('Asia/Kuala_Lumpur'));
$start=$now->modify('-89 days');
if ($report) {
    $rows=[];
    for ($d=$start;$d<=$now;$d=$d->modify('+1 day')) {
        $date=$d->format('Y-m-d');
        $rows[]=['date'=>$date,'data'=>(object)($all[$date]??[])];
    }
    finish(200,$rows);
}
$date=$now->format('Y-m-d');
$page=$x['page'];
foreach (['views','clicks','ms'] as $i=>$k) $all[$date][$page][$i]=($all[$date][$page][$i]??0)+$x[$k];
foreach (array_keys($all) as $day) if ($day<$start->format('Y-m-d')) unset($all[$day]);
$json=json_encode($all);
if (!$json || file_put_contents($path.'.new',$json)!==strlen($json) || !rename($path.'.new',$path)) finish(503);
finish(200,['ok'=>true]);
