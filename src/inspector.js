/**
 * BlueWorldAndRed - Design OS
 * Dual-Doorway Code & IR Inspector
 */
const Inspector = {
  activeTab: "json",

  init() {
    Inspector.bind();
    Doc.onChange(function (doc) {
      if ($("#view-inspector").hasClass("active") || $("#modal-code-export").hasClass("active")) {
        Inspector.refresh();
      }
    });
  },

  refresh() {
    if (!Doc.current) return;
    $("#inspector-json-area").val(JSON.stringify(Doc.current, null, 2));
    
    if (typeof BuildPhase !== "undefined" && BuildPhase.compileToHtml) {
      const htmlCode = BuildPhase.compileToHtml(Doc.current);
      $("#inspector-html-area").val(htmlCode);
    }
  },

  applyJson() {
    const raw = $("#inspector-json-area").val();
    try {
      const parsed = JSON.parse(raw);
      if (!parsed.id || !parsed.kind) {
        throw new Error("Missing required root 'id' or 'kind' property.");
      }
      Doc.load(parsed);
      App.toast("JSON Document IR applied successfully!", "success");
    } catch (e) {
      App.toast("JSON Parse Error: " + e.message, "error");
    }
  },

  copyActive() {
    const areaId = Inspector.activeTab === "json" ? "#inspector-json-area" : "#inspector-html-area";
    const content = $(areaId).val();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(content).then(() => {
        App.toast(`Copied ${Inspector.activeTab.toUpperCase()} to clipboard!`, "success");
      });
    } else {
      $(areaId).select();
      document.execCommand("copy");
      App.toast(`Copied ${Inspector.activeTab.toUpperCase()} to clipboard!`, "success");
    }
  },

  downloadActive() {
    const isJson = Inspector.activeTab === "json";
    const filename = isJson ? "document-ir.json" : "index.html";
    const mimeType = isJson ? "application/json" : "text/html";
    const content = isJson ? $("#inspector-json-area").val() : $("#inspector-html-area").val();

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    App.toast(`Downloaded ${filename}`, "success");
  },

  bind() {
    $("#btn-inspector-apply").on("click", Inspector.applyJson);
    $("#btn-inspector-copy").on("click", Inspector.copyActive);
    $("#btn-inspector-download").on("click", Inspector.downloadActive);

    $(".inspector-code-tab").on("click", function () {
      const tab = $(this).data("tab");
      Inspector.activeTab = tab;
      $(".inspector-code-tab").removeClass("active");
      $(this).addClass("active");

      if (tab === "json") {
        $("#inspector-json-wrapper").show();
        $("#inspector-html-wrapper").hide();
        $("#btn-inspector-apply").show();
      } else {
        $("#inspector-json-wrapper").hide();
        $("#inspector-html-wrapper").show();
        $("#btn-inspector-apply").hide();
      }
      Inspector.refresh();
    });
  }
};
