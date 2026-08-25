<?php
/**
 * BlueWorldAndRed — Projects API
 *
 * CRUD for design projects. Each project is a JSON document containing:
 *   - id: string (unique, URL-safe)
 *   - name: string
 *   - description: string
 *   - doc: object (the Design OS document IR)
 *   - source: "manual" | "generated" | "template"
 *   - generatedFrom: { prompt, style, iterationHtml } (if source === "generated")
 *   - snapshots: array of { ts, label, doc } for version history
 *   - createdAt: timestamp
 *   - updatedAt: timestamp
 *
 * All timestamps are Unix seconds. Storage is one JSON file per project
 * under data/projects/. No database needed.
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$projectsDir = __DIR__ . '/../data/projects/';

// ── Helpers ──────────────────────────────────────────────────────
function sendJson($data, $code = 200) {
    header('Content-Type: application/json; charset=utf-8');
    http_response_code($code);
    echo json_encode($data, JSON_PRETTY_PRINT);
    exit;
}

function projectId($name) {
    // Generate URL-safe ID from name + random suffix
    $slug = preg_replace('/[^a-z0-9]+/', '-', strtolower(trim($name)));
    $slug = trim($slug, '-');
    if (strlen($slug) < 2) $slug = 'project';
    return $slug . '-' . substr(md5(uniqid('', true)), 0, 6);
}

function projectFile($id) {
    global $projectsDir;
    return $projectsDir . basename($id) . '.json';
}

function loadProject($id) {
    $f = projectFile($id);
    if (!file_exists($f)) return null;
    $data = json_decode(file_get_contents($f), true);
    return $data;
}

function saveProjectData($id, $data) {
    global $projectsDir;
    if (!is_dir($projectsDir)) {
        mkdir($projectsDir, 0777, true);
    }
    $data['updatedAt'] = time();
    file_put_contents(projectFile($id), json_encode($data, JSON_PRETTY_PRINT));
    return $data;
}

// ── List all projects ───────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET' && !isset($_GET['id'])) {
    $projects = [];
    if (is_dir($projectsDir)) {
        foreach (glob($projectsDir . '*.json') as $f) {
            $data = json_decode(file_get_contents($f), true);
            if ($data && isset($data['id'])) {
                // Return lightweight listing (no doc body, no snapshots)
                $projects[] = [
                    'id' => $data['id'],
                    'name' => $data['name'] ?? 'Untitled',
                    'description' => $data['description'] ?? '',
                    'source' => $data['source'] ?? 'manual',
                    'updatedAt' => $data['updatedAt'] ?? 0,
                    'createdAt' => $data['createdAt'] ?? 0,
                    'nodeCount' => _countNodes($data['doc'] ?? null),
                    'snapshotCount' => isset($data['snapshots']) ? count($data['snapshots']) : 0,
                ];
            }
        }
    }
    // Sort by updatedAt descending
    usort($projects, function ($a, $b) {
        return ($b['updatedAt'] ?? 0) <=> ($a['updatedAt'] ?? 0);
    });
    sendJson(['projects' => $projects]);
}

// ── Get single project ──────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['id'])) {
    $id = $_GET['id'];
    $project = loadProject($id);
    if (!$project) {
        sendJson(['error' => 'Project not found'], 404);
    }
    sendJson($project);
}

// ── Create or update project ────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!$data || !isset($data['name'])) {
        sendJson(['error' => 'Missing required fields: name'], 400);
    }

    $id = $data['id'] ?? projectId($data['name']);
    $existing = loadProject($id);

    if ($existing) {
        // Update — merge fields
        $existing['name'] = $data['name'];
        if (isset($data['description'])) $existing['description'] = $data['description'];
        if (isset($data['doc'])) $existing['doc'] = $data['doc'];
        if (isset($data['source'])) $existing['source'] = $data['source'];
        if (isset($data['generatedFrom'])) $existing['generatedFrom'] = $data['generatedFrom'];
        if (isset($data['snapshots'])) $existing['snapshots'] = $data['snapshots'];
        $project = saveProjectData($id, $existing);
        sendJson(['ok' => true, 'id' => $id, 'project' => $project]);
    } else {
        // Create new
        $now = time();
        $project = [
            'id' => $id,
            'name' => $data['name'],
            'description' => $data['description'] ?? '',
            'doc' => $data['doc'] ?? _blankDoc($data['name']),
            'source' => $data['source'] ?? 'manual',
            'generatedFrom' => $data['generatedFrom'] ?? null,
            'snapshots' => [],
            'createdAt' => $now,
            'updatedAt' => $now,
        ];
        saveProjectData($id, $project);
        sendJson(['ok' => true, 'id' => $id, 'project' => $project], 201);
    }
}

// ── Delete project ──────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $id = $_GET['id'] ?? '';
    if (!$id) {
        sendJson(['error' => 'Missing id'], 400);
    }
    $f = projectFile($id);
    if (file_exists($f)) {
        unlink($f);
        sendJson(['ok' => true]);
    } else {
        sendJson(['error' => 'Project not found'], 404);
    }
}

// ── Snapshot: save a version ────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $id = $_GET['id'] ?? '';
    if (!$id) {
        sendJson(['error' => 'Missing id'], 400);
    }
    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    $project = loadProject($id);
    if (!$project) {
        sendJson(['error' => 'Project not found'], 404);
    }

    if (isset($data['label']) && isset($data['doc'])) {
        if (!isset($project['snapshots'])) $project['snapshots'] = [];
        $project['snapshots'][] = [
            'ts' => time(),
            'label' => $data['label'],
            'doc' => $data['doc'],
        ];
        // Keep last 20 snapshots
        if (count($project['snapshots']) > 20) {
            $project['snapshots'] = array_slice($project['snapshots'], -20);
        }
    }

    if (isset($data['doc'])) {
        $project['doc'] = $data['doc'];
    }

    $project = saveProjectData($id, $project);
    sendJson(['ok' => true, 'id' => $id, 'project' => $project]);
}

// ── Fallback ────────────────────────────────────────────────────
sendJson(['error' => 'Method not allowed'], 405);

// ── Internal helpers ────────────────────────────────────────────
function _blankDoc($name) {
    return [
        'id' => 'page-' . substr(md5(uniqid('', true)), 0, 8),
        'kind' => 'page',
        'props' => ['title' => $name],
        'children' => [],
    ];
}

function _countNodes($node) {
    if (!$node) return 0;
    $count = 1;
    if (isset($node['children']) && is_array($node['children'])) {
        foreach ($node['children'] as $c) {
            $count += _countNodes($c);
        }
    }
    return $count;
}
