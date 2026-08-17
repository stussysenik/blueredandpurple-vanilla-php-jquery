const Commands = {};

Commands["text:set"] = function (nodeId, value) {
  Doc.apply({ type: "text", id: nodeId, value: value });
};

Commands["prop:set"] = function (nodeId, key, val) {
  Doc.apply({ type: "set", id: nodeId, key: key, val: val });
};

Commands["block:add"] = function (parentId, kind) {
  Doc.apply({ type: "add", parent: parentId, kind: kind });
};

Commands["block:remove"] = function (nodeId) {
  Doc.apply({ type: "remove", id: nodeId });
};

Commands["block:move"] = function (nodeId, toIndex) {
  Doc.apply({ type: "move", id: nodeId, to: toIndex });
};

Commands["doc:undo"] = function () { Doc.undo(); };
Commands["doc:redo"] = function () { Doc.redo(); };

function run(name) {
  const fn = Commands[name];
  if (!fn) { console.warn("Unknown command:", name); return; }
  const args = Array.prototype.slice.call(arguments, 1);
  fn.apply(null, args);
}
