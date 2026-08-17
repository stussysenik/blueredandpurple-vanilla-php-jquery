<?php
/**
 * BlueWorldAndRed — AI Generation Proxy
 * Forwards prompt to Cerebras API, returns multiple visual iterations.
 *
 * POST /api/generate.php
 * Body: { "prompt": string, "style": string, "count": number }
 * Returns: { "iterations": [{ id, title, subtitle, html, style, timestamp }] }
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

// Load .env.local if present
$envFile = __DIR__ . '/../.env.local';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos($line, '=') !== false && strpos($line, '#') !== 0) {
            list($key, $value) = explode('=', $line, 2);
            $key = trim($key);
            $value = trim($value, '"\'');
            if (!isset($_ENV[$key])) {
                $_ENV[$key] = $value;
                putenv("$key=$value");
            }
        }
    }
}

$cerebrasKey = $_ENV['CEREBRAS_API_KEY'] ?? getenv('CEREBRAS_API_KEY') ?? '';

// Parse input
$input = json_decode(file_get_contents('php://input'), true);
if (!$input || empty($input['prompt'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Missing prompt']);
    exit;
}

$prompt = $input['prompt'];
$style = $input['style'] ?? 'dark';
$count = min(max(intval($input['count'] ?? 3), 1), 6);

// If no API key, return error so client can use fallback
if (empty($cerebrasKey)) {
    http_response_code(503);
    echo json_encode(['error' => 'Cerebras API key not configured', 'fallback' => true]);
    exit;
}

// Build system prompt for Cerebras (Llama 3.1 70B)
$systemPrompt = <<<EOT
You are BlueWorldAndRed — a frontend JIT agency AI. You generate complete, production-ready HTML landing pages for B2B clients based on their descriptions.

Rules:
- Output complete valid HTML5 documents
- Use Tachyons CSS via CDN (https://unpkg.com/tachyons@4.12.0/css/tachyons.min.css)
- Use inline <style> for custom CSS variables
- Include: hero section with headline/subhead/CTA, feature grid (4 features with icons), social proof, and footer
- Generate RESPONSIVE layouts
- Use semantic HTML
- Style variations: dark (dark bg, light text), light (white bg), gradient (purple/blue gradients), minimal (clean monochrome)
- Each iteration should have a DIFFERENT visual approach to the same brief
- Output ONLY valid JSON — no markdown, no explanation

Output format per iteration:
{"title": "Compelling headline", "subtitle": "Supporting subheadline", "html": "Complete HTML document as string"}
EOT;

$userPrompt = "Generate {$count} different visual iterations for this brief:\n\n{$prompt}\n\nStyle: {$style}\n\nReturn a JSON array of {$count} objects. Each object has: title, subtitle, html.";

// Call Cerebras API
$ch = curl_init('https://api.cerebras.ai/v1/chat/completions');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 120,
    CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        'Authorization: Bearer ' . $cerebrasKey,
    ],
    CURLOPT_POSTFIELDS => json_encode([
        'model' => 'llama3.1-70b',
        'messages' => [
            ['role' => 'system', 'content' => $systemPrompt],
            ['role' => 'user', 'content' => $userPrompt],
        ],
        'temperature' => 0.9,
        'max_tokens' => 8000,
        'top_p' => 0.9,
    ]),
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$err = curl_error($ch);
curl_close($ch);

if ($err) {
    http_response_code(502);
    echo json_encode(['error' => 'Cerebras API error: ' . $err, 'fallback' => true]);
    exit;
}

if ($httpCode !== 200) {
    http_response_code($httpCode);
    echo json_encode(['error' => 'Cerebras API returned HTTP ' . $httpCode, 'fallback' => true]);
    exit;
}

// Parse Cerebras response
$data = json_decode($response, true);
if (!$data || empty($data['choices'][0]['message']['content'])) {
    http_response_code(502);
    echo json_encode(['error' => 'Invalid Cerebras response', 'fallback' => true]);
    exit;
}

$content = $data['choices'][0]['message']['content'];

// Extract JSON from response (handle markdown code blocks)
$jsonContent = $content;
if (preg_match('/```(?:json)?\s*([\s\S]+?)\s*```/', $content, $matches)) {
    $jsonContent = $matches[1];
}

// Try to find a JSON array in the response
if (preg_match('/\[\s*\{[\s\S]+\}\s*\]/', $jsonContent, $matches)) {
    $jsonContent = $matches[0];
}

$iterations = json_decode($jsonContent, true);

if (!$iterations || !is_array($iterations)) {
    // Single object wrapped in array
    $single = json_decode($jsonContent, true);
    if ($single && isset($single['html'])) {
        $iterations = [$single];
    } else {
        http_response_code(502);
        echo json_encode(['error' => 'Could not parse generated iterations', 'raw' => substr($content, 0, 500), 'fallback' => true]);
        exit;
    }
}

// Normalize iterations
$result = [];
foreach ($iterations as $i => $iter) {
    if (!is_array($iter) || empty($iter['html'])) continue;
    $result[] = [
        'id' => 'cerebras-' . time() . '-' . $i,
        'title' => $iter['title'] ?? 'Iteration ' . ($i + 1),
        'subtitle' => $iter['subtitle'] ?? '',
        'html' => $iter['html'],
        'style' => $style,
        'timestamp' => time(),
    ];
}

if (empty($result)) {
    http_response_code(502);
    echo json_encode(['error' => 'No valid iterations generated', 'fallback' => true]);
    exit;
}

echo json_encode(['iterations' => $result]);
