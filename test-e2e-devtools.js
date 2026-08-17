/**
 * End-to-End Visual & Functional Verification Suite
 * Uses Chrome DevTools Protocol directly via Node.js
 */
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function getJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 1;
    this.callbacks = new Map();
    this.events = [];
    this.consoleLogs = [];

    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.callbacks.has(msg.id)) {
        const { resolve, reject } = this.callbacks.get(msg.id);
        this.callbacks.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
        if (msg.method === 'Runtime.consoleAPICalled') {
          const type = msg.params.type;
          const text = msg.params.args.map(a => a.value || a.description || '').join(' ');
          this.consoleLogs.push({ type, text });
          console.log(`[Browser Console ${type.toUpperCase()}]`, text);
        }
      }
    };
  }

  async ready() {
    return new Promise(resolve => {
      if (this.ws.readyState === 1) return resolve();
      this.ws.onopen = resolve;
    });
  }

  async send(method, params = {}) {
    await this.ready();
    const id = this.id++;
    return new Promise((resolve, reject) => {
      this.callbacks.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) {
      throw new Error(`Eval error: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result ? res.result.value : undefined;
  }

  async screenshot(outputPath) {
    try {
      const res = await Promise.race([
        this.send('Page.captureScreenshot', { format: 'png' }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Screenshot timeout')), 3000))
      ]);
      if (res && res.data) {
        const buffer = Buffer.from(res.data, 'base64');
        fs.writeFileSync(outputPath, buffer);
        console.log(`📸 Screenshot saved: ${outputPath}`);
      }
    } catch (e) {
      console.warn("Screenshot notice:", e.message);
    }
  }
}

async function runTests() {
  console.log("==================================================");
  console.log("🚀 STARTING CHROME DEVTOOLS E2E TEST SUITE");
  console.log("==================================================");

  // 0. Start Built-in HTTP Server
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml'
  };

  const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/') reqPath = '/index.html';
    const filePath = path.join(__dirname, reqPath);
    const ext = path.extname(filePath);
    const contentType = mimeTypes[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      }
    });
  });

  await new Promise(resolve => server.listen(8080, '127.0.0.1', resolve));
  console.log("Local HTTP test server active on http://127.0.0.1:8080");

  const chromePath = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  const port = 9444;

  // 1. Launch Chrome Headless
  const tmpDir = `/tmp/chrome-test-${Date.now()}`;
  console.log("Launching headless Google Chrome with remote debugging on port", port, "dir", tmpDir);
  const chromeProc = spawn(chromePath, [
    `--remote-debugging-port=${port}`,
    '--remote-debugging-address=127.0.0.1',
    `--user-data-dir=${tmpDir}`,
    '--headless=new',
    '--no-first-run',
    '--no-default-browser-check',
    '--window-size=1440,900',
    '--disable-gpu'
  ]);

  await sleep(1500);

  let versionInfo;
  for (let i = 0; i < 10; i++) {
    try {
      versionInfo = await getJson(`http://127.0.0.1:${port}/json/version`);
      break;
    } catch (e) {
      await sleep(500);
    }
  }

  if (!versionInfo) {
    throw new Error("Could not connect to Chrome DevTools port");
  }

  const targets = await getJson(`http://127.0.0.1:${port}/json/list`);
  const target = targets[0];
  console.log("Connected to Chrome target:", target.title, target.webSocketDebuggerUrl);

  const cdp = new CDPClient(target.webSocketDebuggerUrl);
  await cdp.ready();

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('DOM.enable');

  const testResults = [];

  function record(name, pass, details = "") {
    testResults.push({ name, pass, details });
    const status = pass ? "✓ PASS" : "✗ FAIL";
    console.log(`[${status}] ${name} ${details ? '(' + details + ')' : ''}`);
  }

  try {
    // Navigate to local server
    console.log("Navigating to http://127.0.0.1:8080...");
    await cdp.send('Page.navigate', { url: 'http://127.0.0.1:8080' });
    await sleep(2000);

    // Test 1: Page Title & Basic DOM
    const title = await cdp.eval('document.title');
    record("Page Title Check", title.includes("BlueWorldAndRed"), `Title: "${title}"`);

    // Test 2: Initial Document Load & State
    const docLoaded = await cdp.eval('Boolean(Doc.current && Doc.current.id && Doc.current.children.length)');
    record("Document IR Kernel Loaded", docLoaded);

    const initialNodesCount = await cdp.eval('document.querySelectorAll("#canvas [data-kind]").length');
    record("Canvas DOM Fold Rendered", initialNodesCount > 0, `${initialNodesCount} elements rendered`);

    // Test 3: Test All Navigation Tabs
    const tabs = ["studio", "pipeline", "components", "templates", "tokens", "handoff", "inspector"];
    for (const tab of tabs) {
      await cdp.eval(`App.switchView("${tab}")`);
      await sleep(300);
      const isTabActive = await cdp.eval(`$("#view-${tab}").hasClass("active") && $(".nav-tab[data-view='${tab}']").hasClass("active")`);
      record(`Navigation Tab Switch: [${tab}]`, isTabActive);
    }

    // Return to Studio View for Canvas interactive tests
    await cdp.eval('App.switchView("studio")');
    await sleep(300);

    // Test 4: Node Selection & Property Inspector
    const firstTextId = await cdp.eval('$("#canvas [data-kind=\'text\']").first().data("id")');
    await cdp.eval(`Canvas.select("${firstTextId}")`);
    await sleep(200);

    const isSelected = await cdp.eval(`$('[data-id="${firstTextId}"]').hasClass("selected")`);
    const inspectorLoaded = await cdp.eval('Boolean($("#prop-list-container [data-prop]").length)');
    record("Canvas Node Selection", isSelected, `Node: ${firstTextId}`);
    record("Properties Inspector Populated", inspectorLoaded);

    // Test 5: Command Dispatch - Property Change
    await cdp.eval(`run("prop:set", "${firstTextId}", "size", "xl")`);
    await sleep(200);
    const updatedSize = await cdp.eval(`Doc.findNode("${firstTextId}").props.size`);
    record("Command 'prop:set' Updated State", updatedSize === "xl", `New size: ${updatedSize}`);

    // Test 6: Command Dispatch - Add Block
    const countBefore = await cdp.eval('Doc.current.children.length');
    await cdp.eval('run("block:add", Doc.current.id, "section")');
    await sleep(200);
    const countAfter = await cdp.eval('Doc.current.children.length');
    record("Command 'block:add' Section Added", countAfter === countBefore + 1, `${countBefore} -> ${countAfter} children`);

    // Test 7: Undo and Redo
    await cdp.eval('run("doc:undo")');
    await sleep(200);
    const countAfterUndo = await cdp.eval('Doc.current.children.length');
    record("Command 'doc:undo' Reverted Block Addition", countAfterUndo === countBefore);

    await cdp.eval('run("doc:redo")');
    await sleep(200);
    const countAfterRedo = await cdp.eval('Doc.current.children.length');
    record("Command 'doc:redo' Restored Block Addition", countAfterRedo === countAfter);

    // Test 8: Device Switcher
    await cdp.eval('Canvas.setDevice("mobile")');
    await sleep(200);
    const isMobileFrame = await cdp.eval('$("#canvas-frame").hasClass("device-mobile")');
    record("Device Viewport Switcher (Mobile)", isMobileFrame);

    await cdp.eval('Canvas.setDevice("desktop")');
    await sleep(200);

    // Test 9: 4-Phase Agentic Pipeline
    await cdp.eval('App.switchView("pipeline")');
    await sleep(200);

    // Phase 1: Synthesize Spec
    await cdp.eval('$("#btn-generate-spec").click()');
    await sleep(200);
    const specGenerated = await cdp.eval('Boolean(DiscoverPhase.currentSpec && DiscoverPhase.currentSpec.project.brandName)');
    record("Pipeline Phase 1: Spec Synthesis", specGenerated);

    // Phase 2: Design Synthesis
    await cdp.eval('$("#btn-proceed-to-design").click()');
    await sleep(200);
    const designGenerated = await cdp.eval('Boolean(DesignPhase.currentGeneratedDoc && DesignPhase.currentGeneratedDoc.children.length)');
    record("Pipeline Phase 2: Design IR Synthesis", designGenerated);

    // Phase 3: Semantic HTML Compiler
    await cdp.eval('$("#btn-proceed-to-build").click()');
    await sleep(200);
    const htmlCompiled = await cdp.eval('$("#build-code-output").val()');
    record("Pipeline Phase 3: Semantic HTML Compiler", htmlCompiled.includes("<!DOCTYPE html>") && htmlCompiled.includes("BlueWorldAndRed"), `${htmlCompiled.length} chars generated`);

    // Phase 4: Ship & Edge Deployment
    await cdp.eval('$("#btn-proceed-to-ship").click()');
    await sleep(200);
    const isShipActive = await cdp.eval('$("#phase-panel-ship").is(":visible")');
    record("Pipeline Phase 4: Ship & Deploy Panel", isShipActive);

    // Test 10: Component Library Insertion
    await cdp.eval('App.switchView("components")');
    await sleep(200);
    const componentCardsCount = await cdp.eval('$(".comp-card").length');
    record("Component Library Catalog Rendered", componentCardsCount >= 3, `${componentCardsCount} components`);

    // Test 11: Inspector JSON Validation & Live HTML
    await cdp.eval('App.switchView("inspector")');
    await sleep(200);
    const jsonViewContent = await cdp.eval('$("#inspector-json-area").val()');
    record("Inspector JSON IR Content Loaded", jsonViewContent.includes('"kind": "page"'));

    // Test 12: Client Handoff Mode
    await cdp.eval('App.switchView("handoff")');
    await sleep(200);
    const handoffRendered = await cdp.eval('$("#handoff-preview-container [data-kind]").length');
    record("Client Handoff Interactive Prototype Rendered", handoffRendered > 0, `${handoffRendered} nodes in handoff`);

    // Return to Studio and capture final verified screenshot
    await cdp.eval('App.switchView("studio")');
    await sleep(400);
    const screenshotPath = path.join(__dirname, 'e2e-verification-studio.png');
    await cdp.screenshot(screenshotPath);

    // Check for any uncaught browser console errors
    const errorLogs = cdp.consoleLogs.filter(l => l.type === 'error');
    record("Browser Console Cleanliness (Zero Errors)", errorLogs.length === 0, `${errorLogs.length} errors found`);

    console.log("\n==================================================");
    console.log("📊 TEST EXECUTION SUMMARY");
    console.log("==================================================");
    const passed = testResults.filter(t => t.pass).length;
    const total = testResults.length;
    console.log(`Total Tests: ${total} | Passed: ${passed} | Failed: ${total - passed}`);
    console.log(`Success Rate: ${((passed / total) * 100).toFixed(1)}%`);

  } catch (err) {
    console.error("Test Suite Runtime Error:", err);
  } finally {
    chromeProc.kill();
    console.log("Chrome process terminated.");
    process.exit(0);
  }
}

runTests();
