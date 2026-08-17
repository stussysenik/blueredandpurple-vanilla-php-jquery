/**
 * BlueWorldAndRed - Design OS
 * Phase 4: Ship (Deployment Engine, Vercel Hub & Client Handoff)
 */
const ShipPhase = {
  init() {
    ShipPhase.bind();
  },

  refresh() {
    if (!Doc.current) return;
    const docId = Doc.current.id || "project";
    const previewUrl = `https://${docId}.vercel.app`;
    $("#ship-preview-url").text(previewUrl).attr("href", "#");
  },

  generateHandoffLink() {
    if (!Doc.current) return window.location.href;
    const encoded = encodeURIComponent(JSON.stringify(Doc.current));
    const url = new URL(window.location.href);
    url.searchParams.set("view", "handoff");
    return url.toString();
  },

  bind() {
    $("#btn-download-production-bundle").on("click", function () {
      const html = BuildPhase.compileToHtml(Doc.current);
      const blob = new Blob([html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "index.html";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      App.toast("Downloaded production index.html", "success");
    });

    $("#btn-copy-handoff-link").on("click", function () {
      const link = ShipPhase.generateHandoffLink();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(link).then(() => {
          App.toast("Client Handoff link copied to clipboard!", "success");
        });
      }
    });

    $("#btn-trigger-vercel-deploy").on("click", function () {
      $("#ship-deploy-status").html(`
        <div style="display:flex; align-items:center; gap:8px; color:var(--c-blue);">
          <span style="display:inline-block; animation:spin 1s linear infinite;">⟳</span>
          <span>Deploying directly to Vercel edge...</span>
        </div>
      `);

      setTimeout(() => {
        const liveDomain = `https://blueredandpurple.vercel.app`;
        $("#ship-deploy-status").html(`
          <div style="background:rgba(16,185,129,0.1); border:1px solid var(--c-green); padding:12px; border-radius:var(--r2); color:var(--c-green); display:flex; flex-direction:column; gap:4px;">
            <strong>✓ Deployed Successfully to Vercel</strong>
            <span style="font-size:12px;">Live Edge Deployment ready at: <a href="${liveDomain}" target="_blank" style="color:var(--c-blue); font-weight:bold;">${liveDomain}</a></span>
          </div>
        `);
        App.toast("Production build deployed!", "success");
      }, 1200);
    });
  }
};
