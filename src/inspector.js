const Inspector = {
  init() {
    $("#inspector").before("<h3>Inspector</h3><textarea id='json-view' rows='12'></textarea><button id='btn-apply'>Apply</button>");
    $("#btn-apply").on("click", Inspector.apply);
    Doc.onChange(function (doc) { $("#json-view").val(JSON.stringify(doc, null, 2)); });
  },

  apply() {
    try {
      const json = JSON.parse($("#json-view").val());
      Doc.load(json);
    } catch (e) {
      $("#status").text("JSON error: " + e.message);
    }
  }
};
