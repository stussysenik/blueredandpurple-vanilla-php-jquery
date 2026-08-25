<?php
/**
 * BlueWorldAndRed — Generation Endpoint
 *
 * Accepts POST as JSON or form-encoded (HTMX sends form-encoded by default).
 *
 * Tries the Cerebras API when CEREBRAS_API_KEY is configured. Regardless of
 * whether a key exists, a deterministic server-side generator guarantees a
 * response — so the store works fully offline / without any API key.
 *
 * Response shape depends on the caller:
 *   - HTMX request (HX-Request: true)  → HTML partial of iteration cards,
 *     swapped directly into #iterations-grid by HTMX.
 *   - Anything else                    → JSON { "iterations": [...] }.
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, HX-Request');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

$isHtmx = isset($_SERVER['HTTP_HX_REQUEST']) && $_SERVER['HTTP_HX_REQUEST'] === 'true';

// ── Load .env.local ──────────────────────────────────────────────────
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

// ── Parse input (JSON body or form-encoded) ─────────────────────────
$raw = file_get_contents('php://input');
$input = json_decode($raw, true);
if (!$input || !is_array($input)) {
    $input = $_POST;
}

$prompt = trim($input['prompt'] ?? '');
$style = $input['style'] ?? 'dark';
$count = min(max(intval($input['count'] ?? 3), 1), 6);

if ($prompt === '') {
    if ($isHtmx) {
        http_response_code(200);
        echo '<p class="br-muted f6 tc pv4">Describe what you need above, then click Generate.</p>';
        exit;
    }
    http_response_code(400);
    echo json_encode(['error' => 'Missing prompt']);
    exit;
}

// ── Try Cerebras API if a key is present ─────────────────────────────
$cerebrasKey = $_ENV['CEREBRAS_API_KEY'] ?? getenv('CEREBRAS_API_KEY') ?? '';
$iterations = [];

if (!empty($cerebrasKey)) {
    $apiIterations = callCerebras($cerebrasKey, $prompt, $style, $count);
    if (!empty($apiIterations)) {
        $iterations = $apiIterations;
    }
}

// ── Server-side fallback (always works, no key required) ────────────
if (empty($iterations)) {
    $iterations = generateFallback($prompt, $style, $count);
}

// ── Respond ──────────────────────────────────────────────────────────
if ($isHtmx) {
    header('Content-Type: text/html; charset=utf-8');
    echo renderCards($iterations);
    exit;
}

header('Content-Type: application/json; charset=utf-8');
echo json_encode(['iterations' => $iterations]);

// ══════════════════════════════════════════════════════════════════════
// Cerebras API call
// ══════════════════════════════════════════════════════════════════════
function callCerebras($key, $prompt, $style, $count)
{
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

    $ch = curl_init('https://api.cerebras.ai/v1/chat/completions');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 120,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $key,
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

    if ($err || $httpCode !== 200) {
        return null;
    }

    $data = json_decode($response, true);
    if (!$data || empty($data['choices'][0]['message']['content'])) {
        return null;
    }

    $content = $data['choices'][0]['message']['content'];

    $jsonContent = $content;
    if (preg_match('/```(?:json)?\s*([\s\S]+?)\s*```/', $content, $matches)) {
        $jsonContent = $matches[1];
    }
    if (preg_match('/\[\s*\{[\s\S]+\}\s*\]/', $jsonContent, $matches)) {
        $jsonContent = $matches[0];
    }

    $parsed = json_decode($jsonContent, true);
    if (!$parsed) {
        $single = json_decode($jsonContent, true);
        if ($single && isset($single['html'])) {
            $parsed = [$single];
        }
    }
    if (!$parsed || !is_array($parsed)) {
        return null;
    }

    $result = [];
    foreach ($parsed as $i => $iter) {
        if (!is_array($iter) || empty($iter['html'])) {
            continue;
        }
        $result[] = [
            'id' => 'cerebras-' . time() . '-' . $i,
            'title' => $iter['title'] ?? 'Iteration ' . ($i + 1),
            'subtitle' => $iter['subtitle'] ?? '',
            'html' => $iter['html'],
            'style' => $style,
            'timestamp' => time(),
        ];
    }
    return $result;
}

// ══════════════════════════════════════════════════════════════════════
// Server-side fallback generator
// Produces complete, themed landing-page HTML with no external dependency
// beyond the optional Tachyons CDN link. Deterministic per (prompt,index).
// ══════════════════════════════════════════════════════════════════════
function generateFallback($prompt, $style, $count)
{
    $subject = extractSubject($prompt);
    $features = buildFeatures($prompt);
    $palette = paletteFor($style);
    $titleTemplates = titleTemplates($subject);
    $subtitleTemplates = subtitleTemplates($subject);

    $iterations = [];
    for ($i = 0; $i < $count; $i++) {
        $title = $titleTemplates[$i % count($titleTemplates)];
        $subtitle = $subtitleTemplates[$i % count($subtitleTemplates)];
        // Rotate accent per iteration for visual variety.
        $iterPalette = rotateAccent($palette, $i);
        $html = buildLandingPage($title, $subtitle, $iterPalette, $features, $i);
        $iterations[] = [
            'id' => 'local-' . (time() + $i) . '-' . $i,
            'title' => $title,
            'subtitle' => $subtitle,
            'html' => $html,
            'style' => $style,
            'timestamp' => time() + $i,
        ];
    }
    return $iterations;
}

/** Pull a short human subject ("AI design tool") out of the brief. */
function extractSubject($prompt)
{
    $clean = preg_replace('/[^a-zA-Z0-9\s]/', '', $prompt);
    $words = array_values(array_filter(explode(' ', strtolower($clean))));
    // Drop generic stop words, keep the first few meaningful tokens.
    $stop = ['a', 'an', 'the', 'for', 'to', 'of', 'and', 'or', 'with', 'in', 'on', 'at', 'by', 'is', 'are', 'be', 'that', 'this', 'your', 'our', 'my', 'we', 'you', 'it', 'its', 'page', 'site', 'website', 'landing', 'build', 'create', 'make', 'need', 'want'];
    $kept = [];
    foreach ($words as $w) {
        if (!in_array($w, $stop) && strlen($w) > 2) {
            $kept[] = $w;
        }
        if (count($kept) >= 3) break;
    }
    if (empty($kept)) {
        $kept = array_slice($words, 0, 3);
    }
    return ucwords(implode(' ', $kept)) ?: 'Your Product';
}

/** Build 4 features, seeded from prompt keywords for relevance. */
function buildFeatures($prompt)
{
    $lower = strtolower($prompt);
    $pool = [
        ['zap', 'Instant Generation', 'From brief to complete frontend in under 60 seconds.'],
        ['brush', 'Multiple Directions', 'Several visual styles to choose from. Pick your favorite.'],
        ['mobile', 'Fully Responsive', 'Mobile, tablet, desktop — pixel-perfect on every screen.'],
        ['rocket', 'Edge Deployed', 'One click to a global CDN. Live URL in seconds.'],
        ['shield', 'Accessible by Default', 'WCAG 2.1 AA compliant. Semantic HTML. Keyboard navigable.'],
        ['code', 'Production Code', 'Clean, documented, handoff-ready HTML/CSS/JS source.'],
        ['layers', 'Component System', 'Built with utility CSS. Fully customizable, zero bloat.'],
        ['chart', 'Conversion Optimized', 'CTAs, social proof, and flows that drive action.'],
        ['globe', 'Global by Default', 'Internationalization-ready architecture and asset pipeline.'],
        ['lock', 'Secure Foundations', 'CSP, subresource integrity, and best-practice headers built in.'],
    ];
    // Score each feature by keyword overlap with the prompt.
    $scored = [];
    foreach ($pool as $f) {
        $score = 0;
        foreach (explode(' ', $lower) as $w) {
            if (strlen($w) > 3 && strpos($f[1] . ' ' . $f[2], $w) !== false) {
                $score++;
            }
        }
        $scored[] = ['f' => $f, 's' => $score];
    }
    usort($scored, function ($a, $b) {
        return $b['s'] <=> $a['s'];
    });
    $chosen = array_map(function ($item) {
        return $item['f'];
    }, array_slice($scored, 0, 4));
    // Pad if fewer than 4 matched.
    while (count($chosen) < 4) {
        $chosen[] = $pool[count($chosen) % count($pool)];
    }
    return $chosen;
}

function titleTemplates($subject)
{
    return [
        "$subject. Ship Fast.",
        "The Future is $subject",
        "$subject, Solved.",
        "Built for $subject",
        "$subject at Full Speed",
        "Rethink $subject",
    ];
}

function subtitleTemplates($subject)
{
    return [
        "Production-grade frontend, generated on demand. Prompt, iterate, ship — in hours, not weeks.",
        "Stop briefing agencies. Get multiple visual directions instantly and deploy the same day.",
        "Your vision, engineered. Clean HTML, semantic CSS, zero bloat. Ready for your next meeting.",
        "From prompt to production. AI-powered design iterations that close deals and scale.",
    ];
}

/** Base color palette per style. */
function paletteFor($style)
{
    $map = [
        'dark' => ['bg' => '#090a0f', 'surface' => '#11131a', 'text' => '#f1f5f9', 'muted' => '#94a3b8', 'accent' => '#3b82f6', 'accent2' => '#60a5fa', 'border' => 'rgba(148,163,184,0.15)'],
        'light' => ['bg' => '#ffffff', 'surface' => '#f8fafc', 'text' => '#0f172a', 'muted' => '#64748b', 'accent' => '#3b82f6', 'accent2' => '#2563eb', 'border' => 'rgba(15,23,42,0.10)'],
        'gradient' => ['bg' => '#0f0a1e', 'surface' => '#1a1030', 'text' => '#f1f5f9', 'muted' => '#a78bfa', 'accent' => '#8b5cf6', 'accent2' => '#a78bfa', 'border' => 'rgba(167,139,250,0.18)'],
        'minimal' => ['bg' => '#fafafa', 'surface' => '#ffffff', 'text' => '#18181b', 'muted' => '#71717a', 'accent' => '#18181b', 'accent2' => '#3f3f46', 'border' => 'rgba(24,24,27,0.10)'],
    ];
    return $map[$style] ?? $map['dark'];
}

/** Rotate the accent hue per iteration for visual variety. */
function rotateAccent($palette, $step)
{
    $hues = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'];
    $accent = $hues[$step % count($hues)];
    $palette['accent'] = $accent;
    $palette['accent2'] = $accent;
    return $palette;
}

/** Inline-SVG icon helper (no emoji-as-icons, per design system). */
function iconSvg($name, $size = 24)
{
    $icons = [
        'zap' => '<polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polyline>',
        'brush' => '<path d="M18 2V6M18 14V22M10 2V10M10 18V22M2 10H6M2 18H10M14 6H22M14 14H22"></path><circle cx="18" cy="14" r="2"></circle></svg>',
        'mobile' => '<rect x="7" y="2" width="10" height="20" rx="2"></rect><line x1="11" y1="18" x2="13" y2="18"></line>',
        'rocket' => '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path>',
        'shield' => '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>',
        'code' => '<polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>',
        'layers' => '<polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline>',
        'chart' => '<line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line>',
        'globe' => '<circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>',
        'lock' => '<rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>',
    ];
    $inner = $icons[$name] ?? $icons['zap'];
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' . $size . '" height="' . $size . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' . $inner . '</svg>';
}

/** Assemble a complete, standalone landing-page document. */
function buildLandingPage($title, $subtitle, $palette, $features, $seed)
{
    $bg = $palette['bg'];
    $surface = $palette['surface'];
    $text = $palette['text'];
    $muted = $palette['muted'];
    $accent = $palette['accent'];
    $border = $palette['border'];

    $featureHtml = '';
    foreach ($features as $f) {
        $featureHtml .= '<div class="br3 p4" style="background:' . $bg . ';border:1px solid ' . $border . '">'
            . '<div class="f2 mb2" style="color:' . $accent . '">' . iconSvg($f[0], 28) . '</div>'
            . '<h3 class="f5 fw7 mb1" style="color:' . $text . '">' . htmlspecialchars($f[1]) . '</h3>'
            . '<p class="f7 lh-copy" style="color:' . $muted . '">' . htmlspecialchars($f[2]) . '</p>'
            . '</div>';
    }

    // Deterministic social-proof logos (monochrome, no external images).
    $logos = ['Northwind', 'Vercel', 'Linear', 'Stripe', 'Lighthouse', 'Raycast'];
    $logoHtml = '';
    foreach ($logos as $l) {
        $logoHtml .= '<span class="ph3 pv2 br2 f7 fw6" style="border:1px solid ' . $border . ';color:' . $muted . '">' . $l . '</span>';
    }

    return '<!doctype html>'
        . '<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<title>' . htmlspecialchars($title) . '</title>'
        . '<link rel="stylesheet" href="https://unpkg.com/tachyons@4.12.0/css/tachyons.min.css">'
        . '<style>:root{--bg:' . $bg . ';--surface:' . $surface . ';--text:' . $text . ';--muted:' . $muted . ';--accent:' . $accent . ';--border:' . $border . '}'
        . 'body{background:var(--bg);color:var(--text);font-family:Inter,sans-serif;margin:0;-webkit-font-smoothing:antialiased}'
        . '*{box-sizing:border-box}a{color:var(--accent);text-decoration:none}</style>'
        . '</head><body>'
        . '<section class="min-vh-100 flex items-center" style="background:var(--bg)">'
        . '<div class="mw8 center ph4 tc">'
        . '<h1 class="f-headline fw9 lh-title mb3" style="color:var(--text);letter-spacing:-0.03em">' . htmlspecialchars($title) . '</h1>'
        . '<p class="f3 mw6 center lh-copy mb4" style="color:var(--muted)">' . htmlspecialchars($subtitle) . '</p>'
        . '<a href="#" class="dib ph4 pv3 br3 f4 fw7 white no-underline" style="background:var(--accent)">Get Started →</a>'
        . '</div></section>'
        . '<section class="pv5" style="background:var(--surface)">'
        . '<div class="mw8 center ph4">'
        . '<h2 class="f3 fw8 tc mb4" style="color:var(--text)">Why Teams Choose Us</h2>'
        . '<div class="grid gap4" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));">'
        . $featureHtml
        . '</div></div></section>'
        . '<section class="pv5 tc" style="background:var(--bg)">'
        . '<div class="mw8 center ph4">'
        . '<p class="f7 fw6 mb3" style="color:var(--muted)">Trusted by modern teams</p>'
        . '<div class="flex flex-wrap gap3 justify-center">' . $logoHtml . '</div>'
        . '</div></section>'
        . '<footer class="pv4 tc" style="background:var(--surface);border-top:1px solid var(--border)">'
        . '<p class="f7" style="color:var(--muted)">© 2026 — Built with BlueWorldAndRed AI</p>'
        . '</footer>'
        . '</body></html>';
}

// ══════════════════════════════════════════════════════════════════════
// Render iteration cards (HTML partial for HTMX swap)
// ══════════════════════════════════════════════════════════════════════
function renderCards($iterations)
{
    $html = '';
    foreach ($iterations as $i => $iter) {
        $label = chr(65 + $i); // A, B, C ...
        $title = htmlspecialchars($iter['title'] ?? ('Iteration ' . ($i + 1)));
        $subtitle = htmlspecialchars($iter['subtitle'] ?? '');
        // Full HTML lives in data-html (escaped for attribute) for download.
        $dataHtml = htmlspecialchars($iter['html'] ?? '', ENT_QUOTES);
        // iframe srcdoc needs quotes escaped.
        $srcdoc = htmlspecialchars($iter['html'] ?? '', ENT_QUOTES);

        $html .= '<div class="iteration-card fade-in-up" data-index="' . $i . '" data-title="' . $title . '" data-subtitle="' . $subtitle . '" data-html="' . $dataHtml . '">'
            . '<div class="pv4 ph3" style="background:var(--br-surface2); border-bottom:1px solid var(--br-border);">'
            . '<div class="flex justify-between items-center">'
            . '<span class="f6 fw6 white">Iteration ' . $label . '</span>'
            . '<span class="ph2 pv1 br2 f7 fw6" style="background:rgba(16,185,129,0.12);color:var(--br-green);font-size:11px;">Ready</span>'
            . '</div>'
            . '<h4 class="f5 fw7 white mt2 mb1">' . $title . '</h4>'
            . '<p class="br-muted f7 lh-copy">' . $subtitle . '</p>'
            . '</div>'
            . '<div class="p3">'
            . '<div class="br3 mb3 overflow-hidden" style="height:180px;background:var(--br-dark);border:1px solid var(--br-border);position:relative;">'
            . '<iframe class="w-100 h-100" style="border:none;transform:scale(0.5);transform-origin:top left;width:200%;height:200%;" srcdoc="' . $srcdoc . '"></iframe>'
            . '</div>'
            . '<div class="flex gap2">'
            . '<button class="btn-deploy-card flex-1 br3 pv2 f7 fw6 white" style="background:var(--br-blue);border:none;cursor:pointer;">▲ Deploy</button>'
            . '<button class="btn-download-card flex-1 br3 pv2 f7 fw6" data-index="' . $i . '" style="background:var(--br-surface);color:var(--br-muted);border:1px solid var(--br-border);cursor:pointer;">⬇ Download</button>'
            . '</div>'
            . '<button class="btn-studio-card flex-1 br3 pv2 f7 fw6 mt2" style="background:var(--accent-faint);color:var(--accent);border:1px solid var(--accent-subtle);cursor:pointer;" data-html="' . $dataHtml . '" data-title="' . $title . '" data-subtitle="' . $subtitle . '" onclick="storeApp().openInStudio(this.parentElement.parentElement)">'
            . 'Open in Studio →'
            . '</button>'
            . '</div>'
            . '</div>';
    }
    return $html;
}
