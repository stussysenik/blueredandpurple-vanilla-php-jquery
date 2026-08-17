/**
 * BlueWorldAndRed - Design OS
 * Universal Command Registry
 */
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

Commands["block:preset"] = function (parentId, presetData) {
  Doc.apply({ type: "add", parent: parentId, preset: presetData });
};

Commands["block:remove"] = function (nodeId) {
  Doc.apply({ type: "remove", id: nodeId });
};

Commands["block:duplicate"] = function (nodeId) {
  Doc.apply({ type: "duplicate", id: nodeId });
};

Commands["block:move"] = function (nodeId, direction) {
  Doc.apply({ type: "move", id: nodeId, direction: direction });
};

Commands["doc:undo"] = function () {
  Doc.undo();
};

Commands["doc:redo"] = function () {
  Doc.redo();
};

Commands["doc:load"] = function (json) {
  Doc.load(json);
};

Commands["doc:reset"] = function () {
  if (Templates && Templates.projects && Templates.projects[0]) {
    Doc.load(Templates.projects[0].doc);
  }
};

function run(name) {
  const fn = Commands[name];
  if (!fn) {
    console.warn("Unknown command:", name);
    return;
  }
  const args = Array.prototype.slice.call(arguments, 1);
  return fn.apply(null, args);
}
