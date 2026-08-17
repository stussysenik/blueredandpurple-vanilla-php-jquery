const App = {
  init() {
    $.getJSON("index.php?route=api&page=sample")
      .done(function (data) {
        Doc.load(data);
        Canvas.bind();
        Controls.init();
        Inspector.init();
        $("#status").text("Loaded: " + data.id);
      })
      .fail(function () {
        $("#status").text("Error loading document");
      });
  }
};
