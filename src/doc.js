function Doc() {}
Doc.current = null;
Doc.log = [];
Doc.pointer = -1;
Doc._listeners = [];

Doc.load = function (json) {
  if (!json || !json.id || !json.kind) throw new Error("DocError: missing id or kind");
  Doc.current = json;
  Doc.log = [{ type: "load", id: json.id, ts: Date.now() }];
  Doc.pointer = 0;
  Doc._emit();
};

Doc.apply = function (event) {
  Doc.log = Doc.log.slice(0, Doc.pointer + 1);
  event.ts = Date.now();
  Doc.log.push(event);
  Doc.pointer++;
  Doc.current = _foldEvent(Doc.current, event);
  Doc._emit();
};

Doc.undo = function () {
  if (Doc.pointer <= 0) return;
  Doc.pointer--;
  Doc.current = _replay(Doc.log.slice(0, Doc.pointer + 1));
  Doc._emit();
};

Doc.redo = function () {
  if (Doc.pointer >= Doc.log.length - 1) return;
  Doc.pointer++;
  Doc.current = _replay(Doc.log.slice(0, Doc.pointer + 1));
  Doc._emit();
};

Doc.onChange = function (fn) { Doc._listeners.push(fn); };
Doc._emit = function () { Doc._listeners.forEach(fn => fn(Doc.current)); };

function _foldEvent(state, event) {
  if (event.type === "load") return _deepClone(event.data || state);
  if (event.type === "text") return _setProp(state, event.id, "text", event.value);
  if (event.type === "set") return _setProp(state, event.id, event.key, event.val);
  if (event.type === "add") return _addChild(state, event.parent, event.kind);
  if (event.type === "remove") return _removeNode(state, event.id);
  if (event.type === "move") return _moveNode(state, event.id, event.to);
  return state;
}

function _replay(events) {
  let state = null;
  for (const e of events) state = _foldEvent(state, e);
  return state;
}

function _deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

function _setProp(node, id, key, val) {
  if (node.id === id) { node[key] = val; return node; }
  if (node.children) { node.children = node.children.map(c => _setProp(c, id, key, val)); }
  return node;
}

function _addChild(node, parentId, kind) {
  if (node.id === parentId) {
    if (!node.children) node.children = [];
    node.children.push({ id: kind + "-" + Date.now(), kind: kind, props: {}, text: kind === "text" ? "Edit me" : "" });
    return node;
  }
  if (node.children) { node.children = node.children.map(c => _addChild(c, parentId, kind)); }
  return node;
}

function _removeNode(node, id) {
  if (!node.children) return node;
  node.children = node.children.filter(c => c.id !== id);
  node.children = node.children.map(c => _removeNode(c, id));
  return node;
}

function _moveNode(node, id, toIndex) {
  if (!node.children) return node;
  const idx = node.children.findIndex(c => c.id === id);
  if (idx !== -1) {
    const [item] = node.children.splice(idx, 1);
    node.children.splice(toIndex, 0, item);
    return node;
  }
  node.children = node.children.map(c => _moveNode(c, id, toIndex));
  return node;
}
