const Canvas = {
  selected: null,

  render(doc) {
    const el = fold(doc);
    $("#canvas").empty().append(el);
  },

  select(nodeId) {
    $("[data-kind]").removeClass("selected");
    const el = $('[data-id="' + nodeId + '"]');
    el.addClass("selected");
    Canvas.selected = nodeId;
    Controls.showProps(nodeId);
  },

  bind() {
    $("#canvas").on("click", "[data-kind]", function (e) {
      e.stopPropagation();
      Canvas.select($(this).data("id"));
    });

    $("#canvas").on("blur", "[contenteditable]", function () {
      const id = $(this).data("id");
      const text = $(this).text();
      run("text:set", id, text);
    });

    Doc.onChange(function (doc) { Canvas.render(doc); });
  },

  makeEditable(nodeId) {
    const el = $('[data-id="' + nodeId + '"][data-kind="text"]');
    if (el.length) { el.attr("contenteditable", "true").focus(); }
  }
};
