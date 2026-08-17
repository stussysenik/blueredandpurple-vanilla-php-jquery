<?php
$route = $_GET['route'] ?? 'page';
$page = $_GET['page'] ?? 'sample';

if ($route === 'api') {
  header('Content-Type: application/json');
  $pageFile = __DIR__ . '/data/pages/' . basename($page) . '.json';

  if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!$data || !isset($data['id'])) {
      http_response_code(400);
      echo json_encode(['error' => 'Invalid document IR payload']);
      exit;
    }
    if (!is_dir(__DIR__ . '/data/pages')) {
      mkdir(__DIR__ . '/data/pages', 0777, true);
    }
    file_put_contents($pageFile, json_encode($data, JSON_PRETTY_PRINT));
    echo json_encode(['ok' => true, 'id' => $data['id']]);
    exit;
  }

  if (file_exists($pageFile)) {
    readfile($pageFile);
  } else {
    echo json_encode(['error' => 'not found'], JSON_PRETTY_PRINT);
  }
  exit;
}

// Serve the comprehensive web application
readfile(__DIR__ . '/index.html');
exit;
