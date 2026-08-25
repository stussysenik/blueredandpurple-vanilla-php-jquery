/**
 * BlueWorldAndRed - Design OS
 * Core Document IR (Fantasy Virtual Machine Kernel)
 */
function Doc() {}

Doc.current = null;
Doc.log = [];
Doc.pointer = -1;
Doc._listeners = [];

Doc.STORAGE_KEY = "blueworldandred_doc_current";

Doc.load = function (json, skipSave) {
  if (!json || !json.id || !json.kind) {
    console.error("Invalid document payload:", json);
    throw new Error("DocError: missing required 'id' or 'kind' property in document IR");
  }
  Doc.current = _deepClone(json);
  Doc.log = [{ type: "load", id: json.id, ts: Date.now(), data: _deepClone(json) }];
  Doc.pointer = 0;
  if (!skipSave) {
    Doc.saveToStorage();
  }
  // Load is a structural reset — listeners should fully re-render.
  Doc._emit({ type: "load", id: json.id });
};

Doc.apply = function (event) {
  if (!Doc.current) {
    return;
  }
  Doc.log = Doc.log.slice(0, Doc.pointer + 1);
  event.ts = Date.now();
  Doc.log.push(event);
  Doc.pointer++;
  Doc.current = _foldEvent(Doc.current, event);
  Doc.saveToStorage();
  // Pass the event so listeners can choose an in-place patch for
  // content-only changes (text/set) vs. a full rebuild for structural ones.
  Doc._emit(event);
};

Doc.undo = function () {
  if (Doc.pointer <= 0) {
    return false;
  }
  Doc.pointer--;
  Doc.current = _replay(Doc.log.slice(0, Doc.pointer + 1));
  Doc.saveToStorage();
  // Undo/redo can change structure arbitrarily — full rebuild.
  Doc._emit({ type: "load" });
  return true;
};

Doc.redo = function () {
  if (Doc.pointer >= Doc.log.length - 1) {
    return false;
  }
  Doc.pointer++;
  Doc.current = _replay(Doc.log.slice(0, Doc.pointer + 1));
  Doc.saveToStorage();
  Doc._emit({ type: "load" });
  return true;
};

Doc.saveToStorage = function () {
  try {
    if (Doc.current && typeof localStorage !== "undefined") {
      localStorage.setItem(Doc.STORAGE_KEY, JSON.stringify(Doc.current));
    }
  } catch (e) {
    console.warn("Doc storage warning:", e);
  }
};

Doc.loadFromStorage = function () {
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(Doc.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.id && parsed.kind) {
          return parsed;
        }
      }
    }
  } catch (e) {
    console.warn("Doc load storage warning:", e);
  }
  return null;
};

Doc.findNode = function (id) {
  if (!Doc.current) {
    return null;
  }
  return _findNode(Doc.current, id);
};

Doc.findParent = function (id) {
  if (!Doc.current) {
    return null;
  }
  return _findParent(Doc.current, id);
};

Doc.onChange = function (fn) {
  Doc._listeners.push(fn);
};

Doc._emit = function (event) {
  Doc._listeners.forEach((fn) => {
    try {
      fn(Doc.current, event);
    } catch (e) {
      console.error("Doc listener error:", e);
    }
  });
};

/* Internal Event Folders & Reducers */
function _foldEvent(state, event) {
  if (!state && event.type === "load") {
    return _deepClone(event.data);
  }
  const next = _deepClone(state);

  switch (event.type) {
    case "load":
      return _deepClone(event.data || next);

    case "text":
      return _setProp(next, event.id, "text", event.value);

    case "set":
      return _setNodeProp(next, event.id, event.key, event.val);

    case "add":
      return _addChild(next, event.parent, event.kind, event.preset);

    case "remove":
      return _removeNode(next, event.id);

    case "move":
      return _moveNode(next, event.id, event.direction);

    case "duplicate":
      return _duplicateNode(next, event.id);

    default:
      return next;
  }
}

function _replay(events) {
  let state = null;
  for (const e of events) {
    state = _foldEvent(state, e);
  }
  return state;
}

function _deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function _setProp(node, id, key, val) {
  if (node.id === id) {
    node[key] = val;
    return node;
  }
  if (node.children) {
    node.children = node.children.map((c) => _setProp(c, id, key, val));
  }
  return node;
}

function _setNodeProp(node, id, key, val) {
  if (node.id === id) {
    if (!node.props) {
      node.props = {};
    }
    if (val === "" || val === null || val === undefined) {
      delete node.props[key];
    } else {
      node.props[key] = val;
    }
    return node;
  }
  if (node.children) {
    node.children = node.children.map((c) => _setNodeProp(c, id, key, val));
  }
  return node;
}

function _addChild(node, parentId, kind, preset) {
  if (node.id === parentId) {
    if (!node.children) {
      node.children = [];
    }
    if (preset) {
      const copy = _deepClone(preset);
      _regenerateIds(copy);
      node.children.push(copy);
    } else {
      const newNode = {
        id: kind + "-" + Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
        kind: kind,
        props: {},
        text: kind === "text" ? "Click to edit text" : kind === "button" ? "New Action" : "",
      };
      if (kind === "button") {
        newNode.props.variant = "primary";
      }
      if (kind === "section") {
        newNode.props.pad = "md";
      }
      if (kind === "grid") {
        newNode.props.cols = 2;
        newNode.props.gap = "md";
      }
      node.children.push(newNode);
    }
    return node;
  }
  if (node.children) {
    node.children = node.children.map((c) => _addChild(c, parentId, kind, preset));
  }
  return node;
}

function _removeNode(node, id) {
  if (!node.children) {
    return node;
  }
  node.children = node.children.filter((c) => c.id !== id);
  node.children = node.children.map((c) => _removeNode(c, id));
  return node;
}

function _duplicateNode(root, id) {
  const parent = _findParent(root, id);
  if (!parent || !parent.children) {
    return root;
  }
  const idx = parent.children.findIndex((c) => c.id === id);
  if (idx !== -1) {
    const copy = _deepClone(parent.children[idx]);
    _regenerateIds(copy);
    parent.children.splice(idx + 1, 0, copy);
  }
  return root;
}

function _moveNode(root, id, direction) {
  const parent = _findParent(root, id);
  if (!parent || !parent.children) {
    return root;
  }
  const idx = parent.children.findIndex((c) => c.id === id);
  if (idx !== -1) {
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx >= 0 && targetIdx < parent.children.length) {
      const [item] = parent.children.splice(idx, 1);
      parent.children.splice(targetIdx, 0, item);
    }
  }
  return root;
}

function _findNode(node, id) {
  if (!node) {
    return null;
  }
  if (node.id === id) {
    return node;
  }
  if (node.children) {
    for (const c of node.children) {
      const found = _findNode(c, id);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function _findParent(node, id) {
  if (!node || !node.children) {
    return null;
  }
  for (const c of node.children) {
    if (c.id === id) {
      return node;
    }
    const found = _findParent(c, id);
    if (found) {
      return found;
    }
  }
  return null;
}

function _regenerateIds(node) {
  node.id = node.kind + "-" + Date.now().toString(36) + Math.random().toString(36).substr(2, 4);
  if (node.children) {
    node.children.forEach(_regenerateIds);
  }
}
