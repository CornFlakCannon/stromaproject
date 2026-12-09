import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DataTexture,
  DoubleSide,
  DynamicDrawUsage,
  FrontSide,
  Group,
  HemisphereLight,
  Mesh,
  MeshLambertMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  SpotLight,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector3,
  VSMShadowMap,
  WebGLRenderer,
  type Object3D,
  type Side,
} from "three";
import type { Layout, Sheet } from "./BookSwiper";

/*
 * The room the book swiper (components/BookSwiper) draws, in three.js. Loaded
 * with import() from BookSwiper's effect, so only a page that shows the
 * swiper downloads it.
 *
 * Units are page heights: a page is 1 tall and W (its aspect) wide. A book
 * stands upright facing the camera, its spine the vertical line x = 0 of the
 * book's own frame, its leaves lying to the right (unturned) or turned over
 * to the left. Behind the books, a dark wall; in front and above to the left,
 * one spotlight, whose pool lights the book in the middle and whose shadow
 * of it falls on the wall — soft, a variance shadow map.
 *
 * A leaf is a strip of paper bent about its height: the angle of its surface
 * along the width (`theta`) is integrated into a curve, so it never stretches.
 * Lying open it rises off the spine into the gutter; turning, its outer edge
 * runs ahead of the spine and its top corner a little ahead of the bottom one,
 * the way a page lifted by its corner does. Its two faces are two meshes on
 * one set of positions: the front drawn from in front, the back from behind,
 * each with its own picture.
 *
 * A loose sheet (a fanzine: one sheet, printed on both sides) has no spine,
 * no covers and no stack: it is one leaf standing on its own, and it turns
 * over about the vertical line through its middle, bending the same way.
 *
 * Everything that moves is a critically damped spring — the row (`flow`),
 * a book opening (`q`), a leaf turning (`p`) — so a gesture let go mid-way
 * carries on from where and how fast it was. Frames are drawn only while
 * something moves: a still book costs nothing.
 */

/** The camera's vertical field of view, degrees: narrow, so a book is not
 *  bent out of shape by the lens. */
const FOV = 26;
/** Half the view's height at one unit from the camera. */
const TAN = Math.tan((FOV * Math.PI) / 360);
/** How thick a leaf is. */
const PLY = 0.0024;
/** How steeply an open page rises off the spine, radians at the spine. */
const GUTTER = 0.3;
/** How far a turning leaf's outer edge runs ahead of its spine, radians... */
const BEND = 0.8;
/** ...and its top corner ahead of its bottom one, as a page lifted by its
 *  corner twists. Not for looks alone: a leaf turning about the spine stands,
 *  halfway over, in the one plane that holds the camera, and drawn flat it
 *  shrank there to a sliver in the gutter — as if it were sliding under the
 *  facing page rather than passing over it. Twisted, its top leans one way
 *  and its foot the other, so a face of it is in view all the way over.
 *  Kept under 2 - BEND: past that, the leading corner meets the stack
 *  before the rest of the leaf and lands under the page it should cover. */
const TWIST = 0.9;
/** Segments of a leaf across its width and down its height. */
const NX = 24;
const NY = 6;
/** How far above the books the camera stands, for its distance from them. */
const ELEVATION = 0.2;
/** The wall stands this far behind the books. */
const WALL_Z = -0.55;
const PAPER = 0xf3efe7;
const EDGE = 0xe2ddd2;
const WALL = 0x4a4268;
const SPINE = 0x2a2633;
/** Spring rates (rad/s): the higher, the quicker it settles. */
const RATE = { flow: 9, open: 7, turn: 7.5, bend: 16 };
/** Textures kept beyond those in view, so a page turned back is still there. */
const SPARE = 6;

export type SceneBook = {
  pages: Sheet[];
  /** The pages each leaf carries (indices into `pages`), as BookSwiper binds them. */
  leaves: { front: number | null; back: number | null }[];
  /** One sheet, turned over where it stands: its one leaf is never opened. */
  loose: boolean;
};
export type SceneState = { at: number; open: boolean; turned: number };
/** What a point on the screen is over: a book, and which of its pages, if one. */
export type Hit = { book: number; page: number | null };

export type BookScene = {
  /** Where everything should come to rest. */
  set(state: SceneState): void;
  setShadows(on: boolean): void;
  pick(clientX: number, clientY: number): Hit | null;
  /** On screen, in px: the centred book's spine, its page width, and the
   *  distance from one book in the row to the next — for a loose sheet, the
   *  line it turns about and half its width. */
  measure(): { spine: number; page: number; step: number };
  /** Hold the row `offset` books from where it stands (a drag), or let go
   *  of it towards `to`. */
  holdFlow(offset: number): void;
  releaseFlow(to: number): void;
  /** Hold leaf `j` of the centred book at `p` through its turn, bent the
   *  way it is being turned, or let go of it at `v` (turns per second)
   *  towards `to`. */
  holdLeaf(j: number, p: number, forward: boolean): void;
  releaseLeaf(j: number, v: number, to: number): void;
  dispose(): void;
};

type Spring = { x: number; v: number; to: number; held: boolean };
const spring = (x: number): Spring => ({ x, v: 0, to: x, held: false });

/** Advance a spring by `dt` seconds; whether it is still moving. */
function settle(s: Spring, rate: number, dt: number, lo = -Infinity, hi = Infinity): boolean {
  if (s.held) return false;
  const n = Math.max(1, Math.ceil(dt * 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (rate * rate * (s.to - s.x) - 2 * rate * s.v) * h;
    s.x += s.v * h;
    if (s.x < lo || s.x > hi) {
      s.x = Math.min(hi, Math.max(lo, s.x));
      s.v = 0;
    }
  }
  if (Math.abs(s.to - s.x) < 1e-4 && Math.abs(s.v) < 1e-3) {
    s.x = s.to;
    s.v = 0;
    return false;
  }
  return true;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** How near a leaf has to lie to its side, in turns, to count as lying on it:
 *  2° off, its edge covers the stack beneath. */
const LANDED = 0.01;
/** How deep a shut book's spine is: its leaves, and the covers' board. */
const closedSpine = (leaves: number) => leaves * PLY + 0.002;

/**
 * The angle of a leaf's surface at `u` across its width and `v` down its
 * height (both 0–1), `p` of the way through its turn. `gutter` is how much it
 * rises off the spine (0 in a closed book); `lift` how much it is bent, and
 * which way — the sine of the turn, signed by its direction.
 */
function theta(u: number, v: number, p: number, gutter: number, lift: number) {
  const g = gutter * (1 - u) * (1 - u);
  return g * (1 - 2 * p) + Math.PI * p + lift * (BEND * (u - 0.5) + TWIST * (v - 0.5) * u);
}

type Face = { mesh: Mesh; mat: MeshLambertMaterial; sheet: Sheet | null };
type Leaf = {
  front: Face;
  back: Face;
  pos: BufferAttribute;
  nor: BufferAttribute;
  p: Spring;
  /** Which way it bends: 1 turning forward, -1 back, eased between. */
  bend: Spring;
  dirty: boolean;
};
type Volume = {
  outer: Group;
  inner: Group;
  W: number;
  loose: boolean;
  leaves: Leaf[];
  /** How open it is, 0–1. */
  q: Spring;
  blockR: Mesh;
  blockL: Mesh;
  spine: Mesh;
  spineMat: MeshLambertMaterial;
  board: Mesh;
};

type Cached = { tex: Texture | null; used: number; gone: boolean };

/** The pool of light on the wall: full at the middle of the wall, falling
 *  away to nearly nothing at its edges — never a visible rim. */
function poolTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (const [at, v] of [
      [0, 1],
      [0.12, 0.9],
      [0.25, 0.6],
      [0.45, 0.26],
      [0.7, 0.08],
      [1, 0.02],
    ]) {
      const k = Math.round(v * 255);
      r.addColorStop(at, `rgb(${k},${k},${k})`);
    }
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/**
 * The room, drawn into a canvas appended to `host`. `still`: reduced motion,
 * every spring jumps to where it is going. `onReach` hears, in px from the
 * middle of the room, how far across the screen the picture the camera
 * frames reaches — less than half the width on a wide screen, where a book
 * is framed by the height and the sides stay empty; for a row, the whole
 * width — and again whenever that changes, frame by frame as it moves.
 */
export function createBookScene(
  host: HTMLElement,
  books: SceneBook[],
  layout: Layout,
  { still = false, onReach }: { still?: boolean; onReach?: (px: number) => void } = {},
): BookScene {
  const single = layout === "single";
  // The default GPU: a laptop is not woken onto its discrete one for a room
  // this small, which draws only while something in it moves.
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = VSMShadowMap;
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.opacity = "0";
  canvas.style.transition = "opacity 500ms ease";
  host.appendChild(canvas);
  const anisotropy = renderer.capabilities.getMaxAnisotropy();

  const scene = new Scene();
  scene.background = new Color(0x0b0b12);
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 30);

  // The wall, and the light on it. The light is even over the books, so a
  // page is the colour it was printed; the pool it makes on the wall is
  // painted into the wall itself — bright behind the books, dark towards
  // the edges, the colour of the page around — while the shadow on it is
  // the light's own.
  const pool = poolTexture();
  const wall = new Mesh(new PlaneGeometry(8, 8), new MeshLambertMaterial({ color: WALL, map: pool }));
  wall.position.set(-0.25, 0.2, WALL_Z);
  wall.receiveShadow = true;
  scene.add(wall);
  scene.add(new HemisphereLight(0xcfcaff, 0x15121c, 0.75));
  const key = new SpotLight(0xfff4e8, 3.4, 0, 0.45, 0.35, 0);
  key.position.set(-1.5, 2.1, 4.4);
  key.target.position.set(0.15, -0.1, WALL_Z);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  // Depth only from just before the nearest book to just past the wall, so
  // the half-float shadow map spends its precision where things are.
  key.shadow.camera.near = 3.5;
  key.shadow.camera.far = 7.5;
  key.shadow.radius = 9;
  key.shadow.blurSamples = 14;
  key.shadow.bias = -0.0004;
  // The soft shadow blurs depth over ±9 texels (±0.04 page heights). Across
  // the gutter that blur takes in the left page rising towards the light, so
  // the crease reads as nearer than it is and shaded itself in a ragged band.
  // Looking a little off each surface, towards the light, clears that; a
  // shadow lands about 1% of a page late, which nothing shows.
  key.shadow.normalBias = 0.012;
  scene.add(key, key.target);

  // One grid for every leaf: the same triangles and the same picture
  // coordinates, the back's read mirror-wise so it is the right way round
  // once the leaf is turned over.
  const cols = NX + 1;
  const count = cols * (NY + 1);
  const uvF = new Float32Array(count * 2);
  const uvB = new Float32Array(count * 2);
  for (let k = 0; k <= NY; k++) {
    for (let i = 0; i <= NX; i++) {
      const o = (k * cols + i) * 2;
      uvF[o] = i / NX;
      uvF[o + 1] = k / NY;
      uvB[o] = 1 - i / NX;
      uvB[o + 1] = k / NY;
    }
  }
  const idx: number[] = [];
  for (let k = 0; k < NY; k++) {
    for (let i = 0; i < NX; i++) {
      const a = k * cols + i;
      idx.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols);
    }
  }
  const index = new BufferAttribute(new Uint16Array(idx), 1);
  const uvFront = new BufferAttribute(uvF, 2);
  const uvBack = new BufferAttribute(uvB, 2);
  const blockRGeo = new BoxGeometry(1, 1, 1).translate(0.5, 0, 0.5);
  const blockLGeo = new BoxGeometry(1, 1, 1).translate(-0.5, 0, 0.5);
  const spineGeo = new BoxGeometry(1, 1, 1).translate(-0.5, 0, 0.5);
  const boardGeo = new PlaneGeometry(1, 1).translate(0.5, 0, 0);
  const edgeMat = new MeshLambertMaterial({ color: EDGE });
  const paperMat = new MeshLambertMaterial({ color: PAPER });
  const pickable: Object3D[] = [];
  const faces: Face[] = [];

  // Every face wears a picture from the start — a blank one, tinted the
  // colour of paper, until its own arrives — so that the picture arriving
  // swaps a texture and never recompiles the face's shader mid-turn.
  const blank = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  blank.colorSpace = SRGBColorSpace;
  blank.needsUpdate = true;
  const paper = (side: Side) => new MeshLambertMaterial({ color: PAPER, map: blank, side });

  const volumes: Volume[] = books.map((book, bi) => {
    const first = book.pages[0];
    const W = first.width / first.height;
    const outer = new Group();
    const inner = new Group();
    outer.add(inner);
    scene.add(outer);

    const leaves = book.leaves.map((bound): Leaf => {
      const pos = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
      const nor = new BufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage);
      const face = (uv: BufferAttribute, side: Side, page: number | null): Face => {
        const geo = new BufferGeometry();
        geo.setIndex(index);
        geo.setAttribute("position", pos);
        geo.setAttribute("normal", nor);
        geo.setAttribute("uv", uv);
        const mat = paper(side);
        const mesh = new Mesh(geo, mat);
        mesh.receiveShadow = true;
        mesh.userData = { book: bi, page };
        inner.add(mesh);
        pickable.push(mesh);
        const f = { mesh, mat, sheet: page === null ? null : book.pages[page] };
        faces.push(f);
        return f;
      };
      const front = face(uvFront, FrontSide, bound.front);
      const back = face(uvBack, BackSide, bound.back);
      // One mesh casts for both faces: the front, from either side.
      front.mesh.castShadow = true;
      front.mat.shadowSide = DoubleSide;
      return { front, back, pos, nor, p: spring(0), bend: spring(1), dirty: true };
    });

    const solid = (geo: BufferGeometry, mat: MeshLambertMaterial) => {
      const m = new Mesh(geo, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData = { book: bi, page: null };
      inner.add(m);
      pickable.push(m);
      return m;
    };
    const blockR = solid(blockRGeo, edgeMat);
    const blockL = solid(blockLGeo, edgeMat);
    blockR.scale.set(W - 0.004, 0.996, 0.001);
    blockL.scale.set(W - 0.004, 0.996, 0.001);
    blockR.position.x = 0.002;
    blockL.position.x = -0.002;
    const spineMat = new MeshLambertMaterial({ color: SPINE });
    const spine = solid(spineGeo, spineMat);
    spine.scale.set(0.006, 1.004, closedSpine(leaves.length));
    const board = solid(boardGeo, paperMat);
    board.scale.set(W, 1, 1);
    if (book.loose) {
      // A sheet on its own: nothing bound to it, nothing under it.
      for (const m of [blockR, blockL, spine, board]) m.visible = false;
    }
    return { outer, inner, W, loose: book.loose, leaves, q: spring(0), blockR, blockL, spine, spineMat, board };
  });

  const flow = spring(0);
  let state: SceneState = { at: 0, open: false, turned: 0 };
  let width = 0;
  let height = 0;

  /** Where book `o` places from the middle of the row stands, with the
   *  middle one `Q` open: a cover flow while it is closed, the others
   *  crowding to the sides, turned nearly edge-on, while it is open. */
  const rowPose = (o: number, Q: number, W: number) => {
    const d = Math.abs(o);
    const s = Math.sign(o);
    const near = Math.min(d, 1);
    const far = Math.max(d - 1, 0);
    const g1 = lerp(1.1 * W, single ? 1.1 * W : 1.75 * W, Q);
    const g2 = lerp(0.45 * W, 0.13 * W, Q);
    return {
      x: s * (g1 * near + g2 * far),
      z: -lerp(0.32, 0.18, Q) * near - 0.05 * far,
      ry: -s * lerp(0.62, 1.2, Q) * near,
    };
  };

  /** How far the camera stands to see `w` by `h` at the books' plane. */
  const distance = (w: number, h: number) => {
    const aspect = width / Math.max(1, height);
    return Math.max(h / (2 * TAN), w / (2 * TAN * aspect));
  };
  /** The last reach told to `onReach`. */
  let told = -1;

  function shapeLeaf(v: Volume, j: number, leaf: Leaf) {
    const n = v.leaves.length;
    const p = leaf.p.x;
    const gutter = GUTTER * v.q.x;
    const lift = leaf.bend.x * Math.sin(Math.PI * p);
    // The leaf's hinge, on top of the stack it lies on: on the right the
    // first unturned leaf is the highest, on the left the last turned one.
    // A loose sheet has no stack; it is laid out from its left edge too, and
    // moved below so that it turns about its middle.
    const z0 = v.loose ? 0 : lerp((n - j) * PLY, (j + 1) * PLY, p);
    const ds = v.W / NX;
    const pos = leaf.pos.array as Float32Array;
    const nor = leaf.nor.array as Float32Array;
    for (let k = 0; k <= NY; k++) {
      const vv = k / NY;
      const y = vv - 0.5;
      let x = 0;
      let z = z0;
      for (let i = 0; i <= NX; i++) {
        const u = i / NX;
        const t = theta(u, vv, p, gutter, lift);
        const o = (k * cols + i) * 3;
        pos[o] = x;
        pos[o + 1] = y;
        pos[o + 2] = z;
        nor[o] = -Math.sin(t);
        nor[o + 1] = 0;
        nor[o + 2] = Math.cos(t);
        const tm = theta(u + 0.5 / NX, vv, p, gutter, lift);
        x += ds * Math.cos(tm);
        z += ds * Math.sin(tm);
      }
      if (v.loose) {
        // Each row's middle on the axis: the sheet turns about its centre
        // line, the edge that leads running ahead of it.
        const m = (k * cols + NX / 2) * 3;
        const mx = pos[m];
        const mz = pos[m + 2];
        for (let i = 0; i <= NX; i++) {
          const o = (k * cols + i) * 3;
          pos[o] -= mx;
          pos[o + 2] -= mz;
        }
      }
    }
    leaf.pos.needsUpdate = true;
    leaf.nor.needsUpdate = true;
    for (const f of [leaf.front, leaf.back]) {
      f.mesh.geometry.boundingSphere = null;
      f.mesh.geometry.boundingBox = null;
    }
    // One page at a time, a page turned away leaves once it has landed:
    // its back is blank, and the left of the spine is not a page there.
    const away = single && !v.loose && p > 0.999;
    leaf.front.mesh.visible = !away;
    leaf.back.mesh.visible = !away;
  }

  /** The stacks of paper under the top leaves, as thick as the leaves on
   *  each side — they thin and thicken as leaves turn. */
  function shapeBlocks(v: Volume) {
    // Each block is the edge of the leaves lying on its side, so a leaf
    // still in the air does not count. Counted as it turned, the block —
    // a page wide, the colour of page edges — came up under the cover three
    // quarters of the way over and showed as a white sheet flashing in
    // beneath it before it landed, and out again as it lifted to close.
    let right = 0;
    let left = 0;
    for (const l of v.leaves) {
      if (l.p.x < LANDED) right += 1;
      else if (l.p.x > 1 - LANDED) left += 1;
    }
    if (single) left = 0;
    const r = (right - 0.5) * PLY;
    const l = (left - 0.5) * PLY;
    v.blockR.visible = r > PLY * 0.25;
    v.blockL.visible = l > PLY * 0.25;
    v.blockR.scale.z = Math.max(r, 1e-4);
    v.blockL.scale.z = Math.max(l, 1e-4);
  }

  // Drawing on demand.
  let raf = 0;
  let last = 0;
  let shown = false;
  let disposed = false;
  const invalidate = () => {
    if (!raf && !disposed && width > 0) raf = requestAnimationFrame(frame);
  };

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    let moving = false;
    /** Move a spring on: with reduced motion, straight to where it is going. */
    const step = (s: Spring, rate: number, lo?: number, hi?: number) => {
      if (!still) return settle(s, rate, dt, lo, hi);
      if (!s.held) {
        s.x = s.to;
        s.v = 0;
      }
      return false;
    };
    moving = step(flow, RATE.flow) || moving;
    let Q = 0;
    for (const v of volumes) {
      // Reshaped whenever a spring has moved — not only while it is still
      // moving: on the frame a spring arrives (or is stopped at the end of
      // its travel, or jumps there with reduced motion) it has moved too,
      // and a leaf left in the shape of the frame before stayed a little
      // off its rest.
      const q0 = v.q.x;
      const opening = step(v.q, RATE.open, 0, 1);
      moving = opening || moving;
      Q = Math.max(Q, v.q.x);
      const reshape = v.q.x !== q0;
      let any = reshape;
      v.leaves.forEach((leaf, j) => {
        const p0 = leaf.p.x;
        const b0 = leaf.bend.x;
        const a = step(leaf.p, RATE.turn, 0, 1);
        const b = step(leaf.bend, RATE.bend);
        moving = a || b || moving;
        if (reshape || leaf.p.x !== p0 || leaf.bend.x !== b0 || leaf.dirty || leaf.p.held) {
          shapeLeaf(v, j, leaf);
          leaf.dirty = false;
          any = true;
        }
      });
      if (any && !v.loose) shapeBlocks(v);
    }

    volumes.forEach((v, i) => {
      const pose = rowPose(i - flow.x, Q, v.W);
      v.outer.position.set(pose.x, 0, pose.z);
      v.outer.rotation.y = pose.ry;
      // Closed, a book is centred on itself; open as a spread, on its spine.
      // A loose sheet is laid out about its own middle already.
      v.inner.position.x = v.loose ? 0 : -v.W / 2 + (single ? 0 : (v.W / 2) * v.q.x);
      // Shut, the spine wraps the whole stack; open, it sinks behind the
      // gutter, under every leaf, as a bound book's does. Left standing, it
      // rose out of the gutter as a dark rib and cast a sliver of shadow on
      // the right-hand page, which the soft shadow smeared into a ragged band.
      v.spine.scale.z = lerp(closedSpine(v.leaves.length), PLY / 2, v.q.x);
    });

    const centred = volumes[Math.round(Math.min(volumes.length - 1, Math.max(0, flow.x)))];
    const wide = width >= height;
    const Wmax = Math.max(...volumes.map((v) => v.W));
    // A row leaves room for the books either side; a book alone in the room
    // is framed by itself — a loose sheet, which never opens, a little closer.
    const row = volumes.length > 1;
    const shutW = row
      ? Wmax * (wide ? 2.7 : 1.3)
      : centred.W * (centred.loose ? (wide ? 1.7 : 1.2) : wide ? 2.0 : 1.3);
    const openW = centred.W * (single ? 1.22 : 2.4);
    const shut = distance(shutW, row ? 1.45 : 1.4);
    const open = distance(openW, single ? 1.32 : 1.3);
    const d = lerp(shut, open, Q);
    // How far the framed picture reaches from the middle, px: px per unit
    // at the books' plane times half the width framed. A row is framed to
    // run off both edges, so shut it reaches the whole width.
    const px = height / (2 * d * TAN);
    const reach = Math.min(width / 2, lerp(row ? width / 2 / px : shutW / 2, openW / 2, Q) * px);
    if (Math.abs(reach - told) > 0.5) {
      told = reach;
      onReach?.(reach);
    }
    // A little from above: a leaf turning towards the camera is seen
    // arching over, not edge-on.
    camera.position.set(0, d * ELEVATION, d);
    camera.lookAt(0, -0.02, 0);
    camera.near = d * 0.3;
    camera.far = d * 4;
    camera.updateProjectionMatrix();

    renderer.render(scene, camera);
    if (!shown) {
      shown = true;
      canvas.style.opacity = "1";
    }
    if (moving) invalidate();
    else last = 0;
  }

  // Pictures. Each sheet is loaded once, as big as the screen can use, and
  // kept while it is in view or among the few last used; the rest are let go,
  // so a phone holds a handful of pages, not the whole calendar.
  const cache = new Map<string, Cached>();

  function textureSize() {
    const px = Math.max(height, 400) * renderer.getPixelRatio() * 1.4;
    return Math.min(2048, renderer.capabilities.maxTextureSize, Math.max(1024, Math.round(px)));
  }

  /** A sheet's picture, ready to upload: decoded off the main thread where
   *  the browser can (an ImageBitmap, already the right way up for WebGL),
   *  else through an <img>. A vector is drawn at the size it will be seen,
   *  on white; a picture larger than that is drawn down to it; a painted
   *  page is painted at the size it will be seen. */
  async function picture(sheet: Sheet, max: number) {
    if (sheet.paint) {
      // A page set in type (components/typeset), painted now at this size.
      await document.fonts?.ready;
      const c = document.createElement("canvas");
      c.width = Math.round((sheet.width * max) / sheet.height);
      c.height = max;
      const g = c.getContext("2d");
      if (!g) throw new Error("No 2D canvas");
      sheet.paint(g);
      return { source: c, flipY: true };
    }
    const svg = /\.svg($|\?)/i.test(sheet.src);
    const scale = svg ? max / sheet.height : Math.min(1, max / sheet.height);
    const w = Math.round(sheet.width * scale);
    const h = Math.round(sheet.height * scale);
    if (!svg && "createImageBitmap" in window) {
      try {
        const blob = await (await fetch(sheet.src)).blob();
        const bmp = await createImageBitmap(blob, {
          imageOrientation: "flipY",
          ...(scale < 1 / 1.15 ? { resizeWidth: w, resizeHeight: h, resizeQuality: "high" } : {}),
        });
        return { source: bmp, flipY: false };
      } catch {
        // Fall through to an <img>.
      }
    }
    const img = new Image();
    img.decoding = "async";
    img.src = sheet.src;
    await img.decode();
    if (!svg && scale >= 1 / 1.15) return { source: img, flipY: true };
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    if (!g) return { source: img, flipY: true };
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, w, h);
    g.imageSmoothingQuality = "high";
    g.drawImage(img, 0, 0, w, h);
    return { source: c, flipY: true };
  }

  async function load(sheet: Sheet, entry: Cached) {
    let pic: Awaited<ReturnType<typeof picture>>;
    try {
      pic = await picture(sheet, textureSize());
    } catch {
      return;
    }
    const { source, flipY } = pic;
    if (entry.gone || disposed) {
      if (source instanceof ImageBitmap) source.close();
      return;
    }
    const tex = new Texture(source);
    tex.flipY = flipY;
    tex.colorSpace = SRGBColorSpace;
    tex.anisotropy = anisotropy;
    // Cut to the book's page from the middle, as object-fit: cover would,
    // where a sheet is not quite the shape of the first.
    const book = books.find((bk) => bk.pages.includes(sheet));
    if (book) {
      const page = book.pages[0].width / book.pages[0].height;
      const own = sheet.width / sheet.height;
      if (own > page) tex.repeat.set(page / own, 1);
      else tex.repeat.set(1, own / page);
      tex.offset.set((1 - tex.repeat.x) / 2, (1 - tex.repeat.y) / 2);
    }
    tex.needsUpdate = true;
    entry.tex = tex;
    for (const f of faces) {
      if (f.sheet?.src === sheet.src) show(f, tex);
    }
    volumes.forEach((v, i) => {
      if (books[i].pages[0].src === sheet.src) v.spineMat.color.copy(tone(source));
    });
    renderer.initTexture(tex);
    invalidate();
  }

  /** A book's spine, the colour of its cover, darker. */
  function tone(img: CanvasImageSource) {
    const c = document.createElement("canvas");
    c.width = 6;
    c.height = 8;
    const g = c.getContext("2d");
    if (!g) return new Color(SPINE);
    g.drawImage(img, 0, 0, 6, 8);
    const d = g.getImageData(0, 0, 6, 8).data;
    let r = 0;
    let gr = 0;
    let b = 0;
    for (let i = 0; i < d.length; i += 4) {
      r += d[i];
      gr += d[i + 1];
      b += d[i + 2];
    }
    const n = (d.length / 4) * 255;
    return new Color().setRGB((r / n) * 0.5, (gr / n) * 0.5, (b / n) * 0.5, SRGBColorSpace);
  }

  /** Let a picture go, from the GPU and — a decoded bitmap — from memory. */
  function drop(entry: Cached) {
    const image: unknown = entry.tex?.image;
    entry.tex?.dispose();
    if (image instanceof ImageBitmap) image.close();
  }

  function show(f: Face, tex: Texture | null) {
    f.mat.map = tex ?? blank;
    f.mat.color.set(tex ? 0xffffff : PAPER);
  }

  /** The sheets that should be loaded now: every cover, and the leaves
   *  around the centred book's open spread. */
  function wanted() {
    const out = new Set<string>();
    books.forEach((b) => out.add(b.pages[0].src));
    const b = books[state.at];
    const t = state.open ? state.turned : 0;
    for (let j = Math.max(0, t - 2); j <= Math.min(b.leaves.length - 1, t + 2); j++) {
      const { front, back } = b.leaves[j];
      if (front !== null) out.add(b.pages[front].src);
      if (back !== null) out.add(b.pages[back].src);
    }
    return out;
  }

  function reconcile() {
    const want = wanted();
    const now = performance.now();
    for (const src of want) {
      const hit = cache.get(src);
      if (hit) {
        hit.used = now;
        continue;
      }
      const sheet = books.flatMap((b) => b.pages).find((s) => s.src === src);
      if (!sheet) continue;
      const entry: Cached = { tex: null, used: now, gone: false };
      cache.set(src, entry);
      void load(sheet, entry);
    }
    const extra = [...cache.entries()]
      .filter(([src]) => !want.has(src))
      .sort((a, b) => a[1].used - b[1].used);
    for (const [src, entry] of extra.slice(0, Math.max(0, extra.length - SPARE))) {
      entry.gone = true;
      drop(entry);
      cache.delete(src);
      for (const f of faces) {
        if (f.sheet?.src === src) show(f, null);
      }
    }
  }

  const resize = () => {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    invalidate();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  // Every shader the room needs, compiled now rather than on first sight.
  renderer.compile(scene, camera);

  const ray = new Raycaster();
  const ndc = new Vector2();
  const a = new Vector3();
  const b = new Vector3();

  const toScreen = (v: Vector3) => {
    const r = canvas.getBoundingClientRect();
    v.project(camera);
    return r.left + ((v.x + 1) / 2) * r.width;
  };

  return {
    set(next) {
      const was = state;
      state = next;
      flow.to = next.at;
      volumes.forEach((v, i) => {
        const here = i === next.at;
        v.q.to = here && next.open && !v.loose ? 1 : 0;
        // A loose sheet's leaf turns without the sheet being opened.
        const live = here && (next.open || v.loose);
        v.leaves.forEach((leaf, j) => {
          const to = live && j < next.turned ? 1 : 0;
          if (to !== leaf.p.to) leaf.bend.to = to > leaf.p.x ? 1 : -1;
          leaf.p.to = to;
        });
      });
      if (was.at !== next.at || was.open !== next.open || was.turned !== next.turned || !cache.size) {
        reconcile();
      }
      invalidate();
    },
    setShadows(on) {
      key.castShadow = on;
      invalidate();
    },
    pick(x, y) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(pickable, false).find((h) => h.object.visible);
      if (!hit) return null;
      const { book, page } = hit.object.userData as Hit;
      return { book, page };
    },
    measure() {
      scene.updateMatrixWorld();
      const v = volumes[state.at];
      // A loose sheet turns about its middle, its edge half a page away.
      const spine = toScreen(v.inner.localToWorld(a.set(0, 0, 0)));
      const edge = toScreen(v.inner.localToWorld(b.set(v.loose ? v.W / 2 : v.W, 0, 0)));
      const pose = rowPose(1, 0, v.W);
      const here = toScreen(a.set(0, 0, 0));
      const there = toScreen(b.set(pose.x, 0, pose.z));
      return { spine, page: Math.abs(edge - spine), step: Math.abs(there - here) };
    },
    holdFlow(offset) {
      const n = volumes.length - 1;
      let f = state.at + offset;
      if (f < 0) f /= 3;
      else if (f > n) f = n + (f - n) / 3;
      flow.held = true;
      flow.x = f;
      flow.v = 0;
      invalidate();
    },
    releaseFlow(to) {
      flow.held = false;
      flow.to = to;
      invalidate();
    },
    holdLeaf(j, p, forward) {
      const leaf = volumes[state.at].leaves[j];
      if (!leaf) return;
      leaf.bend.to = forward ? 1 : -1;
      leaf.p.held = true;
      leaf.p.x = p;
      leaf.p.v = 0;
      invalidate();
    },
    releaseLeaf(j, v, to) {
      const leaf = volumes[state.at].leaves[j];
      if (!leaf) return;
      leaf.p.held = false;
      leaf.p.v = v;
      leaf.p.to = to;
      invalidate();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      for (const e of cache.values()) drop(e);
      cache.clear();
      pool.dispose();
      blank.dispose();
      scene.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose();
          (o.material as MeshLambertMaterial).dispose();
        }
      });
      renderer.dispose();
      canvas.remove();
    },
  };
}
