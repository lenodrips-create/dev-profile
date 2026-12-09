"use client";

import * as React from "react";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export interface SpiderCrawlerSection {
  title: string;
  items: string[];
}

export interface SpiderCrawlerProps {
  className?: string;
  style?: React.CSSProperties;
  compact?: boolean;
  autopilot?: boolean;
  /**
   * The text the spider walks on. Each section becomes a heading and a
   * numbered two-column list. The whole set loops as it scrolls.
   */
  sections?: SpiderCrawlerSection[];
  /**
   * When true (the default), the wheel and arrow keys scroll the text while
   * the pointer is over the spider. Set false on a page that should keep
   * scrolling normally.
   */
  captureScroll?: boolean;
}

const DEFAULT_SECTIONS: SpiderCrawlerSection[] = [
  {
    title: "Notes",
    items: Array.from(
      { length: 24 },
      (_, i) =>
        [
          "Every line here is a foothold. The spider reads the page by walking on it.",
          "Move the pointer and it follows; press and every planted leg sparks.",
          "Scroll inside it and the text keeps looping underneath its feet.",
          "Words light up where a leg lands, then fade as it steps away.",
        ][i % 4]
    ),
  },
];

const SC_CSS = `
.sc-root {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #070302;
  user-select: none;
  -webkit-user-select: none;
  touch-action: none;
}
.sc-root.sc-passive {
  touch-action: pan-y;
}
.sc-root.sc-compact {
  min-height: 380px;
}
.sc-stage {
  position: relative;
  transform-origin: 0 0;
  will-change: transform;
}
.sc-view {
  position: relative;
  overflow: hidden;
  background: radial-gradient(circle at 50% 24%, #1c0f09 0%, #070302 72%);
}
.sc-page {
  position: absolute;
  top: 0;
  left: 0;
  padding: 36px 40px 80px;
  color: #a08c7c;
  font-family: system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 12px;
  line-height: 1.54;
  will-change: transform;
}
.sc-page .blk {
  margin-bottom: 24px;
}
.sc-page .blk h2 {
  font-family: Georgia, "Times New Roman", serif;
  font-size: 20px;
  font-weight: 600;
  color: #f1e4d3;
  border-bottom: 1px solid rgba(255, 122, 61, 0.2);
  padding-bottom: 6px;
  margin: 0 0 10px 0;
  letter-spacing: -0.01em;
}
.sc-page ol {
  list-style: none;
  margin: 0 0 22px 0;
  padding: 0;
  column-count: 2;
  column-gap: 28px;
}
@media (max-width: 640px) {
  .sc-page { padding: 24px 22px 60px; }
  .sc-page ol { column-count: 1; }
}
.sc-page li {
  margin-bottom: 7px;
  break-inside: avoid;
  color: #9a8676;
  overflow-wrap: anywhere;
}
.sc-page li.l3 {
  color: #c2ab98;
}
.sc-page li b {
  color: #ff7a3d;
  font-weight: 600;
  margin-right: 4px;
  font-variant-numeric: tabular-nums;
}
.sc-page .w {
  display: inline;
  transition: color 0.12s ease-out;
}
.sc-fx,
.sc-gl {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}
.sc-fx { z-index: 2; }
.sc-gl { z-index: 3; }
.sc-cursor {
  position: absolute;
  top: 0;
  left: 0;
  width: 22px;
  height: 22px;
  pointer-events: none;
  z-index: 10;
  will-change: transform;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.8));
}
`;

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const SpiderCrawler: React.FC<SpiderCrawlerProps> = ({
  className = "",
  style = {},
  compact = false,
  autopilot = true,
  sections = DEFAULT_SECTIONS,
  captureScroll = true,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<HTMLCanvasElement>(null);
  const cursorRef = useRef<SVGSVGElement>(null);

  const autopilotRef = useRef(autopilot);
  const captureRef = useRef(captureScroll);
  const sectionsRef = useRef(sections);
  useEffect(() => {
    autopilotRef.current = autopilot;
    captureRef.current = captureScroll;
  }, [autopilot, captureScroll]);

  useEffect(() => {
    const _root = rootRef.current;
    const _stage = stageRef.current;
    const _view = viewRef.current;
    const _pageEl = pageRef.current;
    const _fx = fxRef.current;
    const _glCanvas = glRef.current;
    const _cursorEl = cursorRef.current;
    if (!_root || !_stage || !_view || !_pageEl || !_fx || !_glCanvas || !_cursorEl) {
      return;
    }

    const root: HTMLDivElement = _root;
    const stage: HTMLDivElement = _stage;
    const view: HTMLDivElement = _view;
    const pageEl: HTMLDivElement = _pageEl;
    const fx: HTMLCanvasElement = _fx;
    const glCanvas: HTMLCanvasElement = _glCanvas;
    const cursorEl: SVGSVGElement = _cursorEl;

    let styleEl = document.getElementById("sc-crawler-styles") as HTMLStyleElement | null;
    let createdStyle = false;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "sc-crawler-styles";
      styleEl.textContent = SC_CSS;
      document.head.appendChild(styleEl);
      createdStyle = true;
    }

    const CFG = {
      W: 720,
      H: 1280,
      VIEW_H: 1280,
      VIEW_TOP: 0,
      DURATION: 500 / 30,
      nodes: 24,
      spawnRate: 8.5,
      // Ember palette: [until time, leg/glow colour, foot colour].
      phases: [
        [3.6, "#ff9a5c", "#ffd23d"],
        [8.2, "#ff5a1f", "#ffe0c2"],
        [12.6, "#c4552b", "#ffb38a"],
        [99, "#ff7a3d", "#f2b33d"],
      ] as [number, string, string][],
      glitch: [
        "#ff5a1f",
        "#ff7a3d",
        "#f2b33d",
        "#ffd23d",
        "#c4552b",
        "#ffb38a",
        "#e7dccb",
        "#ff4d4d",
      ],
      seed: 20240611,
    };

    const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function mulberry32(a: number) {
      return function () {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
    const hex = (h: string) => [
      parseInt(h.slice(1, 3), 16),
      parseInt(h.slice(3, 5), 16),
      parseInt(h.slice(5, 7), 16),
    ];

    // The page is the whole text three times over: the middle copy is the
    // one in view, and the scroll wraps between copies so it never ends.
    function buildPage() {
      let n = 0;
      const inner = sectionsRef.current
        .map((s) => {
          const lis = s.items
            .map((t) => {
              n++;
              return `<li class="${n % 8 === 0 ? "l3" : ""}"><b>${n}.</b>${escapeHtml(t)}</li>`;
            })
            .join("");
          return `<h2>${escapeHtml(s.title)}</h2><div style="height:8px"></div><ol>${lis}</ol>`;
        })
        .join("");
      const block = `<section class="blk">${inner}<div style="height:14px"></div></section>`;
      return block + block + block;
    }

    pageEl.innerHTML = buildPage();

    function splitWords(rootNode: HTMLElement) {
      const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT);
      const textNodes: Node[] = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      textNodes.forEach((n) => {
        if (!n.nodeValue || !n.nodeValue.trim()) return;
        const f = document.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) {
            f.appendChild(document.createTextNode(p));
          } else {
            const sp = document.createElement("span");
            sp.className = "w";
            sp.textContent = p;
            f.appendChild(sp);
          }
        });
        if (n.parentNode) n.parentNode.replaceChild(f, n);
      });
    }

    splitWords(pageEl);

    const fxc = fx.getContext("2d")!;
    interface WordToken {
      el: HTMLElement;
      x: number;
      y: number;
      w: number;
      h: number;
      cx: number;
      cy: number;
      txt: string;
      g: number;
      flash: number;
    }

    let words: WordToken[] = [];
    let loopP = 1;
    let wrapLo = 0;
    let startScroll = 0;

    function nearestWord(
      px: number,
      py: number,
      rad: number,
      avoid?: (w: WordToken) => boolean
    ): WordToken | null {
      if (!words.length) return null;
      let lo = 0;
      let hi = words.length;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (words[m].cy < py - rad) lo = m + 1;
        else hi = m;
      }
      let best: WordToken | null = null;
      let bd = rad * rad;
      for (let i = lo; i < words.length && words[i].cy <= py + rad; i++) {
        const k = words[i];
        if (avoid && avoid(k)) continue;
        const dx = Math.max(Math.abs(px - k.cx) - k.w / 2, 0);
        const dy = py - k.cy;
        const d = dx * dx + dy * dy;
        if (d < bd) {
          bd = d;
          best = k;
        }
      }
      return best;
    }

    let stageScale = 1;
    // N64-style low internal resolution: the effect canvases render at 1x even
    // on retina screens. The words are real DOM text, so they stay sharp.
    const DPR = 1;
    let renderScale = 1;

    function measure() {
      pageEl.style.transform = "none";
      const base = pageEl.getBoundingClientRect();
      const sc = stageScale || 1;

      words = ([...pageEl.querySelectorAll(".w")] as HTMLElement[])
        .map((el) => {
          const r = el.getBoundingClientRect();
          const li = el.closest("li");
          const lr = li && li.getBoundingClientRect();
          if (lr && r.top > lr.bottom - 6) return null;
          const w = r.width / sc;
          const h = r.height / sc;
          if (w < 8 || h < 8 || h > 30) return null;
          const existing = (el as unknown as { _tok?: { g: number; flash: number } })._tok;
          const tokenData = existing || { g: 0, flash: 0 };
          if (!existing) {
            (el as unknown as { _tok: { g: number; flash: number } })._tok = tokenData;
          }
          return Object.assign(tokenData, {
            el,
            x: (r.left - base.left) / sc,
            y: (r.top - base.top) / sc,
            w,
            h,
            cx: (r.left - base.left) / sc + w / 2,
            cy: (r.top - base.top) / sc + h / 2,
            txt: el.textContent || "",
          });
        })
        .filter(Boolean) as WordToken[];

      words.sort((a, b) => a.cy - b.cy);
      const blks = [...pageEl.querySelectorAll(".blk")] as HTMLElement[];
      if (blks.length >= 3) {
        const bt = blks.map((b) => (b.getBoundingClientRect().top - base.top) / sc);
        loopP = (bt[2] - bt[0]) / 2;
        wrapLo = bt[1];
        const ol = blks[1].querySelector("ol");
        if (ol) {
          startScroll = (ol.getBoundingClientRect().top - base.top) / sc - CFG.H * 0.3;
        }
      }
    }

    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(0, CFG.W, 0, CFG.VIEW_H, -10, 10);
    const renderer = new THREE.WebGLRenderer({
      canvas: glCanvas,
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0, 0);

    const N_LEG = 8;
    const LEN1 = 44;
    const LEN2 = 54;
    const BODY_MAX = 440;
    const STEP_THR = 28;
    const HIP_Y = [-17, -6, 5, 16];
    const HOME_X = [60, 74, 72, 56];
    const HOME_Y = [-58, -20, 18, 54];

    const linePos = new Float32Array(N_LEG * 2 * 3 * 2 * 3);
    const lineCol = new Float32Array(N_LEG * 2 * 3 * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    lineGeo.setAttribute("color", new THREE.BufferAttribute(lineCol, 3));
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true });
    scene.add(new THREE.LineSegments(lineGeo, lineMat));

    const dotGeo = new THREE.CircleGeometry(3.7, 14);
    const ringGeo = new THREE.CircleGeometry(5.3, 14);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x7a2a0f, side: THREE.DoubleSide });
    const dots = [...Array(N_LEG)].map(() => {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(ringGeo, ringMat);
      const fill = new THREE.Mesh(
        dotGeo,
        new THREE.MeshBasicMaterial({ color: 0xffd23d, side: THREE.DoubleSide })
      );
      fill.position.z = 0.1;
      g.add(ring, fill);
      g.position.z = 1;
      scene.add(g);
      return g;
    });

    const HEAD = { w: 15, h: 44, dotY: -14.3 };
    const head = new THREE.Group();
    const headPlaneGeo = new THREE.PlaneGeometry(HEAD.w, HEAD.h);
    const headEdgesGeo = new THREE.EdgesGeometry(headPlaneGeo);
    const headDotGeo = new THREE.CircleGeometry(3.8, 16);
    const headFillMat = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
    const headEdgeMat = new THREE.LineBasicMaterial({ color: 0xff9a5c });
    const headDotMat = new THREE.MeshBasicMaterial({ color: 0xff5a1f, side: THREE.DoubleSide });

    const headFill = new THREE.Mesh(headPlaneGeo, headFillMat);
    const headEdge = new THREE.LineSegments(headEdgesGeo, headEdgeMat);
    const headDot = new THREE.Mesh(headDotGeo, headDotMat);
    headEdge.position.z = 0.1;
    headDot.position.set(0, HEAD.dotY, 0.2);
    head.add(headFill, headEdge, headDot);
    head.position.z = 5;
    scene.add(head);

    const body: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      ang: number;
      target: { x: number; y: number } | null;
    } = {
      x: 360,
      y: 160,
      vx: 0,
      vy: 0,
      ang: 0,
      target: null,
    };

    interface LegState {
      i: number;
      side: number;
      row: number;
      group: number;
      hx: number;
      hy: number;
      ox: number;
      oy: number;
      fx: number;
      fy: number;
      base: number;
      tok: WordToken | null;
      step: boolean;
      u: number;
      dur: number;
      from: [number, number];
      to: [number, number];
      lift: number;
      jit: number;
      hmx: number;
      hmy: number;
    }

    const legs: LegState[] = [...Array(N_LEG)].map((_, i) => {
      const side = i < 4 ? -1 : 1;
      const row = i % 4;
      return {
        i,
        side,
        row,
        group: (row + (side > 0 ? 1 : 0)) % 2,
        hx: side * 7.5,
        hy: HIP_Y[row],
        ox: side * HOME_X[row],
        oy: HOME_Y[row],
        fx: 0,
        fy: 0,
        base: 0,
        tok: null,
        step: false,
        u: 0,
        dur: 0.2,
        from: [0, 0],
        to: [0, 0],
        lift: 0,
        jit: ((row * 37 + i * 13) % 7) / 7 - 0.5,
        hmx: 0,
        hmy: 0,
      };
    });

    let gait = 0;
    const bodyR = (x: number, y: number): [number, number] => {
      const c = Math.cos(body.ang);
      const s = Math.sin(body.ang);
      return [body.x + x * c - y * s, body.y + x * s + y * c];
    };

    let scrollY = 0;
    let prevScroll: number | null = null;
    let sv = 0;

    function replant(currentScrollY: number) {
      legs.forEach((l) => {
        l.tok = null;
      });
      legs.forEach((l) => {
        const [hx, hy] = bodyR(l.ox, l.oy);
        const k = nearestWord(hx, hy + currentScrollY, 120, (w) =>
          legs.some((o) => o !== l && o.tok === w)
        );
        l.step = false;
        l.lift = 0;
        l.tok = k;
        if (k) {
          l.fx = k.cx + l.jit * k.w * 0.5;
          l.fy = k.cy;
        } else {
          l.fx = hx;
          l.fy = hy + currentScrollY;
        }
        l.base = Math.hypot(l.fx - hx, l.fy - currentScrollY - hy);
      });
    }

    function mapTok(t: WordToken, shift: number) {
      return nearestWord(t.cx, t.cy + shift, 8);
    }

    const glowing = new Set<WordToken>();
    let glowRGB = [255, 154, 92];

    interface GlitchItem {
      kind: string;
      tok: WordToken | { x: number; y: number; w: number; h: number; txt: string };
      col: string;
      t0: number;
      life: number;
      font: string;
      scale: number;
      ang: number;
      len: number;
      th: number;
      rv: number;
      x0: number;
      y0: number;
    }
    const glitches: GlitchItem[] = [];

    function wrapScroll() {
      let shift = 0;
      while (scrollY < wrapLo) {
        scrollY += loopP;
        shift += loopP;
      }
      while (scrollY >= wrapLo + loopP) {
        scrollY -= loopP;
        shift -= loopP;
      }
      if (!shift) return;
      if (prevScroll !== null) prevScroll += shift;
      legs.forEach((l) => {
        l.fy += shift;
        l.from[1] += shift;
        l.to[1] += shift;
        if (l.tok) l.tok = mapTok(l.tok, shift);
      });
      for (const k of [...glowing]) {
        const nk = mapTok(k, shift);
        if (nk) {
          nk.g = Math.max(nk.g, k.g);
          nk.flash = Math.max(nk.flash, k.flash);
          glowing.add(nk);
        }
        k.g = 0;
      }
      for (let i = glitches.length - 1; i >= 0; i--) {
        const g = glitches[i];
        if ("cx" in g.tok) {
          const nk = mapTok(g.tok as WordToken, shift);
          if (nk) {
            g.tok = nk;
            g.y0 += shift;
          } else {
            glitches.splice(i, 1);
          }
        }
      }
    }

    function startStep(l: LegState, curScroll: number, slideVel: number, speed: number) {
      const fast = speed + Math.abs(slideVel);
      const lead = 0.1 + clamp(fast, 0, 900) * 0.0001;
      const px = l.hmx + clamp(body.vx * lead, -60, 60);
      const py =
        l.hmy +
        clamp(body.vy * lead, -60, 60) +
        curScroll -
        clamp(slideVel * lead, -90, 90);
      const av = (w: WordToken) => legs.some((o) => o !== l && o.tok === w);
      const k = nearestWord(px, py, 34, av) || nearestWord(px, py, 90, av);
      l.from = [l.fx, l.fy];
      l.to = k ? [k.cx + l.jit * k.w * 0.5, k.cy] : [px, py];
      l.tok = k || null;
      l.step = true;
      l.u = 0;
      l.dur = clamp(0.17 - fast * 0.0002, 0.06, 0.17);
    }

    function updateBody(dt: number) {
      const T = body.target;
      if (T) {
        const dx = T.x - body.x;
        const dy = T.y - body.y;
        const d = Math.hypot(dx, dy);
        if (d < 1.2) {
          const k = Math.exp(-dt * 16);
          body.vx *= k;
          body.vy *= k;
        } else {
          const sp = Math.min(BODY_MAX, d * 3.5);
          const k = Math.min(1, dt * 14);
          body.vx += ((dx / d) * sp - body.vx) * k;
          body.vy += ((dy / d) * sp - body.vy) * k;
        }
      }
      if (!body.target) {
        const k = Math.exp(-dt * 9);
        body.vx *= k;
        body.vy *= k;
      }
      body.x = clamp(body.x + body.vx * dt, 0, CFG.W);
      body.y = clamp(body.y + body.vy * dt, 0, CFG.VIEW_H);
      if (Math.hypot(body.vx, body.vy) > 40) {
        let da = Math.atan2(body.vx, -body.vy) - body.ang;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        body.ang += da * Math.min(1, dt * 7);
      }
    }

    let rt = 0;
    function updateLegs(dt: number, curScroll: number, slideVel: number) {
      const speed = Math.hypot(body.vx, body.vy);
      legs.forEach((l) => {
        [l.hmx, l.hmy] = bodyR(l.ox, l.oy);
      });
      for (const l of legs) {
        if (!l.step) continue;
        l.u += dt / l.dur;
        if (l.u >= 1) {
          l.u = 1;
          l.step = false;
          l.fx = l.to[0];
          l.fy = l.to[1];
          l.lift = 0;
          l.base = Math.hypot(l.fx - l.hmx, l.fy - curScroll - l.hmy);
          if (l.tok) {
            l.tok.flash = 1;
            if (Math.random() < 0.3) spawnOn(l.tok, rt);
          }
        } else {
          const e = l.u * l.u * (3 - 2 * l.u);
          l.fx = lerp(l.from[0], l.to[0], e);
          l.fy = lerp(l.from[1], l.to[1], e);
          l.lift = Math.sin(Math.PI * l.u);
        }
      }
      legs.forEach((l) => {
        [l.hmx, l.hmy] = bodyR(l.ox, l.oy);
      });
      const str = (l: LegState) => Math.hypot(l.fx - l.hmx, l.fy - curScroll - l.hmy);
      legs.forEach((l) => {
        if (!l.step && str(l) > 96 && str(l) > l.base + 20) {
          startStep(l, curScroll, slideVel, speed);
        }
      });
      if (legs.some((l) => l.step)) return;
      const thr = (l: LegState) => Math.min(Math.max(STEP_THR, l.base + 16), 92);
      const need = (g: number) => legs.some((l) => l.group === g && str(l) > thr(l));
      let g = gait;
      if (!need(g) && need(1 - g)) g = 1 - g;
      if (need(g)) {
        legs.forEach((l) => {
          if (l.group === g && str(l) > thr(l) * 0.35) {
            startStep(l, curScroll, slideVel, speed);
          }
        });
        gait = 1 - g;
      }
    }

    function legKnee(
      hx: number,
      hy: number,
      fx: number,
      fy: number,
      side: number
    ): [number, number] {
      let dx = fx - hx;
      let dy = fy - hy;
      let d = Math.hypot(dx, dy) || 1e-3;
      const maxD = LEN1 + LEN2 - 0.5;
      if (d > maxD) {
        dx *= maxD / d;
        dy *= maxD / d;
        d = maxD;
      }
      const a = (d * d + LEN1 * LEN1 - LEN2 * LEN2) / (2 * d);
      const h = Math.sqrt(Math.max(LEN1 * LEN1 - a * a, 0));
      const ux = dx / d;
      const uy = dy / d;
      const k1: [number, number] = [hx + ux * a - uy * h, hy + uy * a + ux * h];
      const k2: [number, number] = [hx + ux * a + uy * h, hy + uy * a - ux * h];
      const c = Math.cos(body.ang);
      const sn = Math.sin(body.ang);
      const out = (k: [number, number]) =>
        side * ((k[0] - body.x) * c + (k[1] - body.y) * sn);
      return out(k1) > out(k2) ? k1 : k2;
    }

    function phaseColors(t: number) {
      let pi = 0;
      while (pi < CFG.phases.length - 1 && t > CFG.phases[pi][0]) pi++;
      const prev = CFG.phases[Math.max(pi - 1, 0)];
      const cur = CFG.phases[pi];
      const k = pi === 0 ? 0 : clamp((t - (CFG.phases[pi - 1][0] - 0.35)) / 0.7, 0, 1);
      const mix = (a: string, b: string) => hex(a).map((v, i) => lerp(v, hex(b)[i], k));
      return {
        edge: mix(prev[1], cur[1]).map((v) => v / 255),
        node: mix(prev[2], cur[2]).map((v) => v / 255),
      };
    }

    let gEvt = 0;
    function spawnOn(tok: WordToken, t0: number) {
      const rnd = mulberry32(CFG.seed + gEvt++ * 7919);
      const kr = rnd();
      glitches.push({
        kind: kr < 0.45 ? "box" : kr < 0.65 ? "fill" : kr < 0.85 ? "big" : "strip",
        tok,
        col: CFG.glitch[Math.floor(rnd() * CFG.glitch.length)],
        t0,
        life: 0.35 + rnd() * 0.8,
        font: ["mono", "serif", "bold"][Math.floor(rnd() * 3)],
        scale: 1.1 + rnd() * 0.9,
        ang: 0,
        len: 0,
        th: 0,
        rv: rnd(),
        x0: 0,
        y0: 0,
      });
    }

    function burst() {
      legs.forEach((l) => {
        if (l.tok) spawnOn(l.tok, rt);
      });
    }

    function updateGlow(dt: number) {
      const c = new Map<WordToken, number>();
      legs.forEach((l) => {
        if (!l.tok) return;
        const v = !l.step ? 1 : l.u > 0.6 ? ((l.u - 0.6) / 0.4) * 0.85 : 0;
        if (v > 0) c.set(l.tok, Math.max(c.get(l.tok) || 0, v));
      });
      c.forEach((v, k) => {
        k.g = Math.max(k.g, v);
        glowing.add(k);
      });
      for (const k of glowing) {
        if (!c.has(k)) k.g -= dt * 1.1;
        k.flash = Math.max(0, k.flash - dt * 2.8);
        if (k.g <= 0.01) {
          k.g = 0;
          k.el.style.color = "";
          (k.el as HTMLElement & { _step?: number })._step = undefined;
          glowing.delete(k);
          continue;
        }
        const step = Math.round(k.g * 6);
        const el = k.el as HTMLElement & { _step?: number };
        if (el._step !== step) {
          el._step = step;
          const w = Math.round(lerp(185, 255, step / 6));
          el.style.color = `rgb(255,${w},${Math.round(w * 0.8)})`;
        }
      }
    }

    // A soft glow baked once into a small sprite, then stretched over each
    // lit word: one drawImage instead of a live blur per word per frame.
    const SPR_W = 64;
    const SPR_H = 20;
    const SPR_PAD = 22;
    const glowSprite = document.createElement("canvas");
    glowSprite.width = SPR_W + SPR_PAD * 2;
    glowSprite.height = SPR_H + SPR_PAD * 2;
    const spriteCtx = glowSprite.getContext("2d")!;
    let spriteKey = "";
    function bakeGlow(rgb: number[]) {
      // Quantise the colour so the sprite is rebuilt a handful of times per
      // palette change, not every frame.
      const q = rgb.map((v) => v & 0xf0);
      const key = q.join(",");
      if (key === spriteKey) return;
      spriteKey = key;
      spriteCtx.clearRect(0, 0, glowSprite.width, glowSprite.height);
      spriteCtx.shadowColor = `rgba(${key},0.95)`;
      spriteCtx.shadowBlur = 18;
      spriteCtx.fillStyle = `rgba(${key},0.35)`;
      spriteCtx.fillRect(SPR_PAD, SPR_PAD, SPR_W, SPR_H);
    }

    function drawGlows(ctx: CanvasRenderingContext2D, curScroll: number) {
      bakeGlow(glowRGB);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = `rgb(${glowRGB})`;
      for (const k of glowing) {
        const y = k.y - curScroll;
        if (y < -20 || y > CFG.VIEW_H + 10) continue;
        const sx = (k.w + 4) / SPR_W;
        const sy = (k.h - 2) / SPR_H;
        ctx.globalAlpha = Math.min(1, 0.75 * k.g + 0.6 * k.flash);
        ctx.drawImage(
          glowSprite,
          k.x - 2 - SPR_PAD * sx,
          y + 1 - SPR_PAD * sy,
          glowSprite.width * sx,
          glowSprite.height * sy
        );
        ctx.globalAlpha = 0.9 * k.g;
        ctx.fillRect(k.x, y + k.h - 2, k.w, 1.5);
      }
      ctx.restore();
    }

    function drawGlitches(t: number, curScroll: number) {
      const c = fxc;
      c.setTransform(renderScale, 0, 0, renderScale, 0, 0);
      c.clearRect(0, 0, CFG.W, CFG.VIEW_H);
      c.textBaseline = "middle";
      drawGlows(c, curScroll);
      for (let i = glitches.length - 1; i >= 0; i--) {
        const g = glitches[i];
        const u = (t - g.t0) / g.life;
        if (u >= 1 || u < 0) {
          if (u >= 1) glitches.splice(i, 1);
          continue;
        }
        const k = g.tok;
        const x = k.x;
        const y = k.y - curScroll;
        const w = k.w;
        const h = k.h;
        const cx = x + w / 2;
        const cy = y + h / 2;
        const env = u < 0.12 ? u / 0.12 : u > 0.8 ? (1 - u) / 0.2 : 1;
        const flick = REDUCED ? 1 : Math.sin(u * 70 + g.rv * 9) > -0.65 ? 1 : 0.35;
        c.globalAlpha = clamp(env, 0, 1) * flick;
        if (g.kind === "box") {
          c.strokeStyle = g.col;
          c.lineWidth = 1.3;
          c.strokeRect(x - 2.5, y - 1, w + 5, h + 2);
        } else if (g.kind === "fill") {
          const s = 1 + (g.scale - 1) * Math.min(1, u * 5);
          c.fillStyle = g.col;
          const bw = (w + 6) * s;
          const bh = (h + 4) * s;
          c.fillRect(cx - bw / 2, cy - bh / 2, bw, bh);
          c.fillStyle = "#1a0a04";
          c.font = `${g.font === "mono" ? "" : "700 "}${Math.round(14 * s)}px ${
            g.font === "serif" ? "Georgia,serif" : "ui-monospace,monospace"
          }`;
          c.textAlign = "center";
          c.fillText(k.txt.slice(0, 18), cx, cy + 1);
        } else if (g.kind === "big") {
          const s = 1 + (g.scale - 1) * 0.9;
          c.fillStyle = "#000";
          c.fillRect(x - 2, y, w + 4, h);
          c.fillStyle = g.col;
          c.textAlign = "center";
          c.font =
            g.font === "serif"
              ? `italic ${Math.round(15 * s)}px Georgia,serif`
              : g.font === "bold"
              ? `700 ${Math.round(15 * s)}px Helvetica,Arial,sans-serif`
              : `${Math.round(14 * s)}px ui-monospace,monospace`;
          c.fillText(k.txt.slice(0, 22), cx + (g.rv - 0.5) * 30, cy);
        } else {
          c.fillStyle = g.col;
          c.fillRect(x - 4, y + 2, Math.max(w + 90, 160) * Math.min(1, u * 4), h - 4);
          c.fillStyle = "rgba(0,0,0,.65)";
          c.font = "9px ui-monospace,monospace";
          c.textAlign = "left";
          c.fillText(k.txt.slice(0, 34), x, cy + 1);
        }
        c.globalAlpha = 1;
      }
    }

    const ptr = {
      x: CFG.W / 2,
      y: 220,
      seen: true,
      in: false,
    };
    let wheelImp = 0;
    let edgeV = 0;
    let rootRect = root.getBoundingClientRect();

    const updateRect = () => {
      rootRect = root.getBoundingClientRect();
    };

    const toView = (clientX: number, clientY: number) => ({
      x: (clientX - rootRect.left) / stageScale,
      y: (clientY - rootRect.top) / stageScale,
    });

    function aim(p: { x: number; y: number }, updateCursorNow = false) {
      ptr.x = clamp(p.x, 0, CFG.W);
      ptr.y = clamp(p.y, 0, CFG.H);
      ptr.seen = true;
      ptr.in = true;
      body.target = { x: ptr.x, y: ptr.y };
      if (updateCursorNow) {
        cursorEl.style.display = "block";
        cursorEl.style.transform = `translate3d(${ptr.x - 3}px, ${ptr.y - 2}px, 0)`;
      }
    }

    // The page around the orb may scroll, so the rect is refreshed per move.
    const onPointerMove = (e: PointerEvent) => {
      updateRect();
      aim(toView(e.clientX, e.clientY), true);
    };
    const onPointerEnter = (e: PointerEvent) => {
      updateRect();
      aim(toView(e.clientX, e.clientY), true);
    };
    const onPointerLeave = () => {
      ptr.in = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      updateRect();
      aim(toView(e.clientX, e.clientY), true);
      burst();
    };
    const onWheel = (e: WheelEvent) => {
      if (!ptr.in || !captureRef.current) return;
      wheelImp += e.deltaY / stageScale;
      e.preventDefault();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (!ptr.in || !captureRef.current) return;
      const k = {
        ArrowUp: -120,
        ArrowDown: 120,
        PageUp: -CFG.H * 0.8,
        PageDown: CFG.H * 0.8,
      }[e.key];
      if (k) {
        wheelImp += k;
        e.preventDefault();
      }
    };

    root.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("pointerenter", onPointerEnter, { passive: true });
    root.addEventListener("pointerleave", onPointerLeave, { passive: true });
    root.addEventListener("pointerdown", onPointerDown, { passive: true });
    root.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    function fit() {
      updateRect();
      const vw = root.clientWidth || 720;
      const vh = root.clientHeight || 520;
      stageScale = clamp(vw / 720, 0.5, 1.4);
      CFG.W = Math.ceil(vw / stageScale);
      CFG.H = Math.ceil(vh / stageScale);
      CFG.VIEW_H = CFG.H;

      const px = (n: number) => n + "px";
      stage.style.width = px(CFG.W);
      stage.style.height = px(CFG.H);
      stage.style.transform = `scale(${stageScale})`;

      view.style.width = px(CFG.W);
      view.style.height = px(CFG.H);
      pageEl.style.width = px(CFG.W);

      fx.style.width = px(CFG.W);
      fx.style.height = px(CFG.H);
      glCanvas.style.width = px(CFG.W);
      glCanvas.style.height = px(CFG.H);

      renderScale = stageScale * DPR;
      fx.width = Math.round(CFG.W * renderScale);
      fx.height = Math.round(CFG.H * renderScale);

      renderer.setPixelRatio(renderScale);
      renderer.setSize(CFG.W, CFG.H, false);
      cam.left = 0;
      cam.right = CFG.W;
      cam.top = 0;
      cam.bottom = CFG.H;
      cam.updateProjectionMatrix();
    }

    const ro = new ResizeObserver(() => {
      fit();
      measure();
      scrollY = wrapLo + ((((scrollY - wrapLo) % loopP) + loopP) % loopP);
      replant(scrollY);
    });
    ro.observe(root);

    let last = performance.now();
    let animFrameId = 0;
    const EDGE_MAX = 850;
    let onScreen = true;
    const io = new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
      if (onScreen && !animFrameId) {
        last = performance.now();
        animFrameId = requestAnimationFrame(frame);
      }
    });
    io.observe(root);

    function frame(now: number) {
      animFrameId = 0;
      if (!onScreen) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      rt += dt;

      if (autopilotRef.current && !ptr.in) {
        const ax = CFG.W * 0.5 + Math.sin(rt * 0.55) * (CFG.W * 0.28);
        const ay = CFG.H * 0.45 + Math.sin(rt * 1.1) * (CFG.H * 0.2);
        ptr.x = ax;
        ptr.y = ay;
        body.target = { x: ax, y: ay };
        wheelImp += 38 * dt;
      }

      let move = 0;
      if (wheelImp) {
        const m = wheelImp * Math.min(1, dt * 9);
        wheelImp -= m;
        if (Math.abs(wheelImp) < 0.5) wheelImp = 0;
        move += m;
      }
      let ev = 0;
      if (ptr.in) {
        const zone = clamp(CFG.H * 0.24, 70, 230);
        if (body.y < zone) {
          ev = -Math.pow(1 - body.y / zone, 1.4) * EDGE_MAX;
        } else if (body.y > CFG.H - zone) {
          ev = Math.pow(1 - (CFG.H - body.y) / zone, 1.4) * EDGE_MAX;
        }
      }
      edgeV += (ev - edgeV) * Math.min(1, dt * 10);
      move += edgeV * dt;
      scrollY += move;
      wrapScroll();
      pageEl.style.transform = `translate3d(0,${-scrollY}px,0)`;

      if (prevScroll !== null) {
        const ds = scrollY - prevScroll;
        if (Math.abs(ds) > 500) {
          glitches.length = 0;
          replant(scrollY);
          sv = 0;
        } else {
          if (!ptr.in) body.y = clamp(body.y - ds, 30, CFG.H - 30);
          sv += (-ds / dt - sv) * 0.3;
        }
      }
      prevScroll = scrollY;

      updateBody(dt);
      updateLegs(dt, scrollY, sv);

      const col = phaseColors(rt % CFG.DURATION);
      glowRGB = col.edge.map((v) => Math.round(v * 255));
      updateGlow(dt);

      let vi = 0;
      const put = (
        ax: number,
        ay: number,
        bx: number,
        by: number,
        r: number,
        g: number,
        b: number
      ) => {
        for (let d = 0; d < 3; d++) {
          const o = (d - 1) * 0.75;
          const j = vi * 6;
          linePos[j] = ax; linePos[j + 1] = ay + o; linePos[j + 2] = 0;
          linePos[j + 3] = bx; linePos[j + 4] = by + o; linePos[j + 5] = 0;
          lineCol[j] = r; lineCol[j + 1] = g; lineCol[j + 2] = b;
          lineCol[j + 3] = r; lineCol[j + 4] = g; lineCol[j + 5] = b;
          vi++;
        }
      };

      legs.forEach((l, i) => {
        const [hx, hy] = bodyR(l.hx, l.hy);
        const fxPos = l.fx;
        const fyPos = l.fy - scrollY;
        const k = legKnee(hx, hy, fxPos, fyPos, l.side);
        const kx = k[0] + (k[0] - body.x) * 0.08 * l.lift;
        const ky = k[1] + (k[1] - body.y) * 0.08 * l.lift;
        const m = l.lift * 0.75;
        const r = lerp(col.edge[0], 1, m);
        const g = lerp(col.edge[1], 1, m);
        const b = lerp(col.edge[2], 1, m);
        put(hx, hy, kx, ky, r, g, b);
        put(kx, ky, fxPos, fyPos, r, g, b);
        const dot = dots[i];
        dot.position.set(fxPos, fyPos, 1);
        dot.scale.setScalar(1 + 0.8 * l.lift);
        (
          dot.children[1] as THREE.Mesh<THREE.CircleGeometry, THREE.MeshBasicMaterial>
        ).material.color.setRGB(
          lerp(col.node[0], 1, l.lift * 0.6),
          lerp(col.node[1], 1, l.lift * 0.6),
          lerp(col.node[2], 1, l.lift * 0.6)
        );
      });

      lineGeo.attributes.position.needsUpdate = true;
      lineGeo.attributes.color.needsUpdate = true;
      head.position.set(body.x, body.y, 5);
      head.rotation.z = body.ang;

      drawGlitches(rt, scrollY);

      if (ptr.seen && !ptr.in) {
        cursorEl.style.display = "block";
        cursorEl.style.transform = `translate3d(${ptr.x - 3}px, ${ptr.y - 2}px, 0)`;
      }

      renderer.render(scene, cam);
      animFrameId = requestAnimationFrame(frame);
    }

    fit();
    body.x = CFG.W / 2;
    body.y = Math.min(CFG.H * 0.35, 260);
    body.target = { x: ptr.x, y: ptr.y };
    measure();
    scrollY = startScroll;
    replant(scrollY);

    cursorEl.style.display = "block";
    cursorEl.style.transform = `translate(${ptr.x - 3}px, ${ptr.y - 2}px)`;

    try {
      if (!REDUCED && typeof view.animate === "function") {
        view.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 800,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        });
      }
    } catch {
      view.style.opacity = "1";
    }

    last = performance.now();
    animFrameId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animFrameId);
      ro.disconnect();
      io.disconnect();
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerenter", onPointerEnter);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);

      if (createdStyle && styleEl?.parentNode) {
        styleEl.parentNode.removeChild(styleEl);
      }

      lineGeo.dispose();
      lineMat.dispose();
      dotGeo.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      dots.forEach((d) => {
        const fill = d.children[1] as THREE.Mesh<
          THREE.CircleGeometry,
          THREE.MeshBasicMaterial
        >;
        fill.material.dispose();
      });
      headPlaneGeo.dispose();
      headEdgesGeo.dispose();
      headDotGeo.dispose();
      headFillMat.dispose();
      headEdgeMat.dispose();
      headDotMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={`sc-root ${compact ? "sc-compact" : ""} ${captureScroll ? "" : "sc-passive"} ${className}`}
      style={{ cursor: "none", ...style }}
    >
      <div ref={stageRef} className="sc-stage">
        <div ref={viewRef} className="sc-view">
          <div ref={pageRef} className="sc-page" />
          <canvas ref={fxRef} className="sc-fx" />
          <canvas ref={glRef} className="sc-gl" />
          <svg
            ref={cursorRef}
            className="sc-cursor"
            viewBox="0 0 22 22"
            aria-hidden="true"
          >
            <path
              d="M3 2 L3 17 L7 13.2 L9.8 19.5 L12.2 18.4 L9.6 12.2 L15 12.2 Z"
              fill="#fff"
              stroke="#111"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};

export const Component = SpiderCrawler;
export default SpiderCrawler;
