// mit license, 2026 kevin n chen

const MIN_CELL = 1;

const ROOT_EL = document.querySelector("main > div");
const ROOT = { el: ROOT_EL, children: null };
let VIEWPORT_RECT;
let DEPTH;
let QUADKEY = [];

function split(node) {
  const nw = document.createElement("div");
  const ne = document.createElement("div");
  const sw = document.createElement("div");
  const se = document.createElement("div");
  node.children = [
    { el: nw, children: null },
    { el: ne, children: null },
    { el: sw, children: null },
    { el: se, children: null },
  ];
  node.el.replaceChildren(nw, ne, sw, se);
}

function merge(node) {
  node.children = null;
  node.el.replaceChildren();
}

function quadkey(x, y) {
  let ux = (x - VIEWPORT_RECT.left) / VIEWPORT_RECT.width;
  let uy = (y - VIEWPORT_RECT.top) / VIEWPORT_RECT.height;
  const key = [];
  for (let i = 0; i < DEPTH - 1; i++) {
    const qx = ux >= 0.5 ? 1 : 0;
    const qy = uy >= 0.5 ? 1 : 0;
    key.push(qy * 2 + qx);
    ux = ux * 2 - qx;
    uy = uy * 2 - qy;
  }
  return key;
}

function update(next) {
  let overlap = 0;
  while (overlap < next.length && next[overlap] === QUADKEY[overlap]) {
    overlap++;
  }
  if (overlap === next.length && overlap === QUADKEY.length) {
    return;
  }

  let node = ROOT;
  for (let i = 0; i < overlap; i++) {
    node = node.children[QUADKEY[i]];
  }
  if (overlap < QUADKEY.length) {
    merge(node.children[QUADKEY[overlap]]);
  }
  for (let i = overlap; i < next.length; i++) {
    node = node.children[next[i]];
    split(node);
  }
  // console.log(QUADKEY);
  QUADKEY = next;
}

function recompute_depth() {
  VIEWPORT_RECT = ROOT_EL.getBoundingClientRect();
  const d = Math.floor(Math.log2(Math.min(VIEWPORT_RECT.width, VIEWPORT_RECT.height) / MIN_CELL));
  if (d !== DEPTH) {
    console.log("DEPTH", d);
    DEPTH = d;
  }
}

recompute_depth();
split(ROOT);

window.addEventListener("mousemove", (event) => {
  update(quadkey(event.clientX, event.clientY));
});

window.addEventListener("resize", recompute_depth);
