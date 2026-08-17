<?php
$route = $_GET['route'] ?? 'page';
$page = $_GET['page'] ?? 'home';

if ($route === 'api') {
  header('Content-Type: application/json');
  $file = __DIR__ . '/data/pages/' . basename($page) . '.json';

  if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!$data || !isset($data['id'])) { http_response_code(400); echo json_encode(['error' => 'invalid']); exit; }
    file_put_contents($data['id'] . '.json', json_encode($data, JSON_PRETTY_PRINT));
    echo json_encode(['ok' => true, 'id' => $data['id']]);
    exit;
  }

  if (file_exists($file)) { readfile($file); }
  else { echo json_encode(['error' => 'not found'], JSON_PRETTY_PRINT); }
  exit;
}
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BlueWorldAndRed — Design OS</title>
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/blocks.css">
  <link rel="stylesheet" href="css/chrome.css">
  <style>
    body { margin: 0; }
    #app { display: grid; grid-template-columns: 1fr 300px; grid-template-rows: 1fr 40px; height: 100vh; }
    #canvas { overflow: auto; padding: var(--s5); }
    #controls { border-left: 1px solid var(--line); overflow: auto; padding: var(--s3); }
    #status { grid-column: 1 / -1; border-top: 1px solid var(--line); padding: 0 var(--s3); display: flex; align-items: center; font-size: var(--t2); color: var(--muted); }
    [data-kind] { outline: 1px solid transparent; outline-offset: 2px; transition: outline-color 0.1s; cursor: pointer; }
    [data-kind]:hover { outline-color: var(--line); }
    [data-kind].selected { outline-color: var(--c1); }
    [contenteditable]:focus { outline: 2px solid var(--c1); outline-offset: 2px; }
  </style>
</head>
<body>
  <div id="app">
    <main id="canvas"></main>
    <aside id="controls">
      <div id="palette"></div>
      <div id="props"></div>
      <div id="inspector"></div>
    </aside>
    <footer id="status">Ready</footer>
  </div>

  <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
  <script src="src/doc.js"></script>
  <script src="src/fold.js"></script>
  <script src="src/commands.js"></script>
  <script src="src/canvas.js"></script>
  <script src="src/controls.js"></script>
  <script src="src/inspector.js"></script>
  <script src="src/app.js"></script>
  <script>App.init();</script>
</body>
</html>
