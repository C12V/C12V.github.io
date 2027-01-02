(function () {
  "use strict";

  const STACK_PALETTE = Object.freeze({
    "JavaScript": { light: "#b45309", dark: "#e08a47", cls: "sw-js" },
    "C++20": { light: "#1d4ed8", dark: "#60a5fa", cls: "sw-cpp" },
    "Python": { light: "#15803d", dark: "#4ade80", cls: "sw-py" },
    "HTML / CSS": { light: "#9d174d", dark: "#f472b6", cls: "sw-html" },
    "Java": { light: "#6d28d9", dark: "#a78bfa", cls: "sw-java" },
    "C++ / JS": { light: "#0f766e", dark: "#2dd4bf", cls: "sw-cppjs" }
  });

  const STACK_FALLBACK = Object.freeze({ light: "#475569", dark: "#94a3b8", cls: "sw-other" });

  function getStackStyle(langKey, isDark) {
    const entry = STACK_PALETTE[langKey] || STACK_FALLBACK;
    return { color: isDark ? entry.dark : entry.light, cls: entry.cls };
  }

  function readPalette() {
    const cs = window.getComputedStyle(document.documentElement);
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      isDark: isDark,
      paper: cs.getPropertyValue("--paper").trim() || (isDark ? "#121210" : "#f6f4ee"),
      paperAlt: cs.getPropertyValue("--paper-alt").trim() || (isDark ? "#1b1a17" : "#efece3"),
      ink: cs.getPropertyValue("--ink").trim() || (isDark ? "#ece9e0" : "#141412"),
      muted: cs.getPropertyValue("--ink-muted").trim() || (isDark ? "#a6a095" : "#57534c"),
      faint: cs.getPropertyValue("--ink-faint").trim() || (isDark ? "#7d786e" : "#78736a"),
      rule: cs.getPropertyValue("--rule").trim() || (isDark ? "#2b2924" : "#d9d4c8"),
      accent: cs.getPropertyValue("--accent").trim() || (isDark ? "#e07a47" : "#9a3412"),
      live: cs.getPropertyValue("--live").trim() || (isDark ? "#4ade80" : "#15803d"),
      sun: isDark ? "#f0a854" : "#d97706",
      sunFill: isDark ? "rgba(240, 168, 84, 0.24)" : "rgba(217, 119, 6, 0.22)",
      sunGlow: isDark ? "rgba(240, 168, 84, 0.09)" : "rgba(217, 119, 6, 0.08)",
      slate: isDark ? "#94a3b8" : "#334155",
      slateSoft: isDark ? "rgba(148, 163, 184, 0.20)" : "rgba(51, 65, 85, 0.14)",
      crimson: isDark ? "#f07b7b" : "#b91c1c",
      crimsonSoft: isDark ? "rgba(240, 123, 123, 0.22)" : "rgba(185, 28, 28, 0.16)",
      sage: isDark ? "#5ec985" : "#15803d",
      grid: isDark ? "rgba(236, 233, 224, 0.07)" : "rgba(20, 20, 18, 0.06)"
    };
  }

  function sizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(80, Math.round(rect.width));
    const h = Math.max(12, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: w, h: h };
  }

  function drawGrid(ctx, w, h, step, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }
  }

  function drawCardSol(ctx, w, h, p) {
    drawGrid(ctx, w, h, 18, p.grid);
    const rx = Math.round(w * 0.16);
    const ry = Math.round(h * 0.22);
    const rw = Math.round(w * 0.54);
    const rh = Math.round(h * 0.62);

    ctx.fillStyle = p.paper;
    ctx.fillRect(rx, ry, rw, rh);

    const winX = rx + rw * 0.22;
    const winW = rw * 0.56;
    const grad = ctx.createLinearGradient(winX + winW * 0.5, ry, rx + rw * 0.9, ry + rh);
    grad.addColorStop(0, p.sunFill);
    grad.addColorStop(0.7, p.sunGlow);
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(winX, ry);
    ctx.lineTo(winX + winW, ry);
    ctx.lineTo(rx + rw * 0.98, ry + rh * 0.88);
    ctx.lineTo(rx + rw * 0.34, ry + rh * 0.88);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(rx, ry, rw, rh);

    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(winX, ry);
    ctx.lineTo(winX + winW, ry);
    ctx.stroke();

    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = p.faint;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(winX, ry - 12, winW, 12);
    ctx.setLineDash([]);

    ctx.fillStyle = p.paperAlt;
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 1.2;
    ctx.fillRect(rx + rw * 0.38, ry + rh * 0.44, 34, 18);
    ctx.strokeRect(rx + rw * 0.38, ry + rh * 0.44, 34, 18);

    ctx.fillStyle = p.sage;
    ctx.beginPath();
    ctx.arc(rx + rw * 0.2, ry + rh * 0.3, 5, 0, Math.PI * 2);
    ctx.fill();

    const cx = w * 0.84;
    const cy = h * 0.5;
    const cr = Math.min(26, h * 0.24);
    ctx.strokeStyle = p.muted;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, cr * 0.58, Math.PI * 1.05, Math.PI * 1.92);
    ctx.strokeStyle = p.sun;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const sx = cx + Math.cos(Math.PI * 1.32) * cr * 0.58;
    const sy = cy + Math.sin(Math.PI * 1.32) * cr * 0.58;
    ctx.fillStyle = p.sun;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.faint;
    ctx.font = "bold 9px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText("N", cx, cy - cr - 5);
    ctx.fillText("SPA 2.5D", rx + rw * 0.5, ry + rh + 13);
  }

  function drawCardForensics(ctx, w, h, p) {
    drawGrid(ctx, w, h, 18, p.grid);
    const mid = Math.round(w * 0.44);

    ctx.strokeStyle = p.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mid + 0.5, 10);
    ctx.lineTo(mid + 0.5, h - 10);
    ctx.stroke();

    const bx = 22;
    const by = 18;
    const bw = mid - 38;
    const bh = h - 38;
    const cols = 8;
    const rows = 5;
    const cw = bw / cols;
    const ch = bh / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hot = c >= 4 && c <= 6 && r >= 1 && r <= 3;
        ctx.fillStyle = hot ? p.crimsonSoft : p.slateSoft;
        ctx.fillRect(bx + c * cw + 1, by + r * ch + 1, cw - 2, ch - 2);
      }
    }
    ctx.strokeStyle = p.crimson;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(bx + 4 * cw, by + ch, 3 * cw, 3 * ch);
    ctx.fillStyle = p.faint;
    ctx.font = "bold 9px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText("JPEG GHOST", bx, h - 7);

    const sx = mid + 14;
    const sw = w - sx - 18;
    const baseY = h * 0.62;
    ctx.strokeStyle = p.faint;
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx, h * 0.34);
    ctx.lineTo(sx + sw, h * 0.34);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const t = i / 90;
      const px = sx + t * sw;
      const spike = Math.exp(-Math.pow((t - 0.56) * 24, 2)) * (h * 0.42);
      const wave = Math.sin(t * 26) * 4 + Math.cos(t * 11) * 2.5;
      const py = baseY + wave - spike;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const cutX = sx + 0.56 * sw;
    ctx.strokeStyle = p.crimson;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cutX, 14);
    ctx.lineTo(cutX, h - 20);
    ctx.stroke();
    ctx.fillStyle = p.crimson;
    ctx.font = "bold 9px ui-monospace, monospace";
    ctx.textAlign = "right";
    ctx.fillText("z = 6.48", cutX - 4, 22);
    ctx.fillStyle = p.faint;
    ctx.textAlign = "left";
    ctx.fillText("ENF 60 Hz · HILBERT", sx, h - 7);
  }

  function drawCardVulkan(ctx, w, h, p) {
    drawGrid(ctx, w, h, 18, p.grid);
    const stages = [
      { x: 0.08, y: 0.24, bw: 0.11, bh: 0.50, fill: p.slateSoft, label: "E0" },
      { x: 0.24, y: 0.34, bw: 0.10, bh: 0.34, fill: p.slateSoft, label: "E1" },
      { x: 0.40, y: 0.42, bw: 0.12, bh: 0.20, fill: p.sunFill, label: "BN" },
      { x: 0.58, y: 0.34, bw: 0.10, bh: 0.34, fill: p.slateSoft, label: "D1" },
      { x: 0.74, y: 0.24, bw: 0.11, bh: 0.50, fill: p.sunFill, label: "D0" }
    ];

    ctx.strokeStyle = p.muted;
    ctx.lineWidth = 1.1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(w * 0.135, h * 0.24);
    ctx.lineTo(w * 0.135, h * 0.14);
    ctx.lineTo(w * 0.795, h * 0.14);
    ctx.lineTo(w * 0.795, h * 0.24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w * 0.29, h * 0.34);
    ctx.lineTo(w * 0.29, h * 0.26);
    ctx.lineTo(w * 0.63, h * 0.26);
    ctx.lineTo(w * 0.63, h * 0.34);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < stages.length; i++) {
      const s = stages[i];
      const bx = w * s.x;
      const by = h * s.y;
      const bw = w * s.bw;
      const bh = h * s.bh;
      ctx.fillStyle = s.fill;
      ctx.strokeStyle = i === 2 || i === 4 ? p.accent : p.ink;
      ctx.lineWidth = 1.4;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = p.ink;
      ctx.font = "bold 9px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(s.label, bx + bw * 0.5, by + bh * 0.5);

      if (i < stages.length - 1) {
        const next = stages[i + 1];
        ctx.strokeStyle = p.muted;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(bx + bw + 2, h * 0.51);
        ctx.lineTo(w * next.x - 2, h * 0.51);
        ctx.stroke();
      }
    }

    const barX = w * 0.08;
    const barW = w * 0.77;
    const barY = h * 0.84;
    ctx.fillStyle = p.rule;
    ctx.fillRect(barX, barY, barW, 5);
    ctx.fillStyle = p.accent;
    ctx.fillRect(barX, barY, barW * 0.68, 5);
    ctx.fillStyle = p.faint;
    ctx.font = "bold 9px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText("9 PASSES VRAM · DP4a", barX, barY - 6);
    ctx.textAlign = "right";
    ctx.fillStyle = p.accent;
    ctx.fillText("1080p · 10.6 ms", barX + barW, barY - 6);
  }

  function drawCardFaro(ctx, w, h, p) {
    drawGrid(ctx, w, h, 18, p.grid);
    const padX = 20;
    const bw = (w - padX * 2) / 14;
    const baseY = h * 0.74;
    const heights = [0.22, 0.18, 0.58, 0.16, 0.24, 0.72, 0.19, 0.15, 0.21, 0.88, 0.20, 0.14, 0.64, 0.22];
    const active = [false, false, true, false, false, true, false, false, false, true, false, false, true, false];

    ctx.strokeStyle = p.accent;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padX, h * 0.42);
    ctx.lineTo(w - padX, h * 0.42);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < heights.length; i++) {
      const bh = heights[i] * (h * 0.58);
      const bx = padX + i * bw + 2;
      ctx.fillStyle = active[i] ? p.accent : p.slateSoft;
      ctx.fillRect(bx, baseY - bh, bw - 4, bh);
      if (active[i]) {
        ctx.strokeStyle = p.ink;
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, baseY - bh, bw - 4, bh);
      }
    }

    ctx.fillStyle = p.faint;
    ctx.font = "bold 9px ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText("BMW 128-DOC BLOCK SKIP", padX, h - 10);
    ctx.textAlign = "right";
    ctx.fillStyle = p.accent;
    ctx.fillText("22.15 GB/s AVX2", w - padX, h - 10);
  }

  function drawCardMlkem(ctx, w, h, p) {
    drawGrid(ctx, w, h, 18, p.grid);
    const ox = 28;
    const oy = h * 0.54;
    const b1x = 24;
    const b1y = -8;
    const b2x = 8;
    const b2y = 20;

    for (let i = -1; i <= 5; i++) {
      for (let j = -2; j <= 2; j++) {
        const px = ox + i * b1x + j * b2x;
        const py = oy + i * b1y + j * b2y;
        if (px < 12 || px > w * 0.52 || py < 12 || py > h - 16) continue;
        ctx.fillStyle = (i === 2 && j === 0) ? p.accent : p.muted;
        ctx.beginPath();
        ctx.arc(px, py, (i === 2 && j === 0) ? 3.5 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + b1x * 2, oy + b1y * 2);
    ctx.stroke();

    ctx.strokeStyle = p.slate;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(ox + b2x * 2, oy + b2y * 2);
    ctx.stroke();

    const rx = w * 0.58;
    const boxW = w * 0.34;
    ctx.fillStyle = p.paper;
    ctx.strokeStyle = p.ink;
    ctx.lineWidth = 1.3;
    ctx.fillRect(rx, 20, boxW, 24);
    ctx.strokeRect(rx, 20, boxW, 24);
    ctx.fillRect(rx, 52, boxW, 24);
    ctx.strokeRect(rx, 52, boxW, 24);
    ctx.fillStyle = p.sunFill;
    ctx.strokeStyle = p.accent;
    ctx.fillRect(rx, h - 38, boxW, 24);
    ctx.strokeRect(rx, h - 38, boxW, 24);

    ctx.fillStyle = p.ink;
    ctx.font = "bold 9px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ML-KEM-768", rx + boxW * 0.5, 32);
    ctx.fillText("X25519 RFC 7748", rx + boxW * 0.5, 64);
    ctx.fillStyle = p.accent;
    ctx.fillText("X-WING KEM", rx + boxW * 0.5, h - 26);
  }

  function drawCardHnsw(ctx, w, h, p) {
    drawGrid(ctx, w, h, 18, p.grid);
    const layers = [
      { y: h * 0.24, pts: [0.16, 0.48, 0.78] },
      { y: h * 0.50, pts: [0.14, 0.32, 0.48, 0.65, 0.84] },
      { y: h * 0.76, pts: [0.10, 0.22, 0.34, 0.46, 0.58, 0.70, 0.82, 0.91] }
    ];

    for (let li = 0; li < layers.length; li++) {
      const ly = layers[li];
      ctx.strokeStyle = p.rule;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, ly.y);
      ctx.lineTo(w * 0.92, ly.y);
      ctx.stroke();

      ctx.strokeStyle = p.slateSoft;
      for (let i = 0; i < ly.pts.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(w * ly.pts[i], ly.y);
        ctx.lineTo(w * ly.pts[i + 1], ly.y);
        ctx.stroke();
      }

      for (let i = 0; i < ly.pts.length; i++) {
        ctx.fillStyle = p.paper;
        ctx.strokeStyle = p.muted;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(w * ly.pts[i], ly.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = p.faint;
      ctx.font = "bold 9px ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillText("L" + (2 - li), 10, ly.y + 3);
    }

    const path = [
      [w * 0.16, layers[0].y],
      [w * 0.48, layers[0].y],
      [w * 0.48, layers[1].y],
      [w * 0.65, layers[1].y],
      [w * 0.70, layers[2].y],
      [w * 0.82, layers[2].y]
    ];
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < path.length; i++) {
      if (i === 0) ctx.moveTo(path[i][0], path[i][1]);
      else ctx.lineTo(path[i][0], path[i][1]);
    }
    ctx.stroke();
    for (let i = 0; i < path.length; i++) {
      ctx.fillStyle = i === path.length - 1 ? p.accent : p.paper;
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(path[i][0], path[i][1], 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  function drawCardDiagram(canvas, slug) {
    if (!canvas) return;
    const sized = sizeCanvas(canvas);
    const ctx = sized.ctx;
    const w = sized.w;
    const h = sized.h;
    const p = readPalette();

    ctx.fillStyle = p.paperAlt;
    ctx.fillRect(0, 0, w, h);

    if (slug === "sol-no-ape") drawCardSol(ctx, w, h, p);
    else if (slug === "pericia-midia-local") drawCardForensics(ctx, w, h, p);
    else if (slug === "ffx-vulkan-neural-upscaler") drawCardVulkan(ctx, w, h, p);
    else if (slug === "faro-search") drawCardFaro(ctx, w, h, p);
    else if (slug === "mlkem-fips203-py") drawCardMlkem(ctx, w, h, p);
    else if (slug === "rabitq-hnsw-cpp") drawCardHnsw(ctx, w, h, p);
  }

  function createHeroWorkbench(opts) {
    const canvas = opts.canvas;
    const readoutEl = opts.readoutEl;
    const primaryLink = opts.primaryLink;
    const secondaryLink = opts.secondaryLink;
    const tabs = opts.tabs;

    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = {
      mode: "sol",
      lang: opts.initialLang === "en" ? "en" : "pt",
      pointerX: -1,
      pointerY: -1,
      hovering: false,
      phase: 0.35,
      raf: 0,
      lastTs: 0
    };

    const META = {
      sol: {
        primaryLabel: { pt: "Abrir Sol no Apê ↗", en: "Open Live App ↗" },
        primaryHref: "https://sol-no-ape.vercel.app",
        secondaryLabel: { pt: "Código ↗", en: "Source ↗" },
        secondaryHref: "https://github.com/C12V/sol-no-ape"
      },
      enf: {
        primaryLabel: { pt: "Abrir Perícia Local ↗", en: "Open Forensics Lab ↗" },
        primaryHref: "https://pericia-midia-local.vercel.app",
        secondaryLabel: { pt: "Código ↗", en: "Source ↗" },
        secondaryHref: "https://github.com/C12V/pericia-midia-local"
      },
      perf: {
        primaryLabel: { pt: "Vulkan Upscaler ↗", en: "Vulkan Upscaler ↗" },
        primaryHref: "https://github.com/C12V/ffx-vulkan-neural-upscaler",
        secondaryLabel: { pt: "Faro Search ↗", en: "Faro Search ↗" },
        secondaryHref: "https://github.com/C12V/faro-search"
      }
    };

    function fmtNum(str) {
      return st.lang === "en" ? str : str.replace(".", ",");
    }

    function updateLinks() {
      const m = META[st.mode];
      primaryLink.href = m.primaryHref;
      primaryLink.textContent = m.primaryLabel[st.lang];
      secondaryLink.href = m.secondaryHref;
      secondaryLink.textContent = m.secondaryLabel[st.lang];
    }

    function drawSol(ctx, w, h, p, tNorm) {
      drawGrid(ctx, w, h, 22, p.grid);
      const hour = 6.5 + tNorm * 11.0;
      const sunAngle = (tNorm - 0.5) * 1.48;
      const altDeg = Math.max(8, 66 * Math.sin(tNorm * Math.PI));
      const azDeg = Math.round(78 + tNorm * 212);
      const dli = (3.2 + Math.sin(tNorm * Math.PI) * 9.8).toFixed(1);

      const rx = w * 0.10;
      const ry = h * 0.24;
      const rw = w * 0.62;
      const rh = h * 0.62;

      ctx.fillStyle = p.paper;
      ctx.fillRect(rx, ry, rw, rh);

      const winL = rx + rw * 0.18;
      const winR = rx + rw * 0.78;
      const shiftX = Math.tan(sunAngle) * rh * 0.68;
      const reachY = ry + rh * Math.min(0.96, 0.38 + (1 - altDeg / 90) * 0.62);

      const grad = ctx.createLinearGradient((winL + winR) * 0.5, ry, (winL + winR) * 0.5 + shiftX * 0.5, reachY);
      grad.addColorStop(0, p.sunFill);
      grad.addColorStop(0.75, p.sunGlow);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(winL, ry);
      ctx.lineTo(winR, ry);
      ctx.lineTo(winR + shiftX, reachY);
      ctx.lineTo(winL + shiftX, reachY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(rx, ry, rw, rh);

      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(winL, ry);
      ctx.lineTo(winR, ry);
      ctx.stroke();

      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = p.faint;
      ctx.lineWidth = 1.1;
      ctx.strokeRect(winL, ry - 14, winR - winL, 14);
      ctx.setLineDash([]);

      const deskX = rx + rw * 0.42;
      const deskY = ry + rh * 0.46;
      ctx.fillStyle = p.paperAlt;
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 1.2;
      ctx.fillRect(deskX, deskY, 44, 22);
      ctx.strokeRect(deskX, deskY, 44, 22);
      ctx.fillStyle = p.ink;
      ctx.fillRect(deskX + 12, deskY + 9, 20, 4);

      const cx = w * 0.85;
      const cy = h * 0.50;
      const cr = Math.min(34, h * 0.22);
      ctx.strokeStyle = p.muted;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = p.sun;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, cr * 0.7, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();

      const sAng = Math.PI * (1.05 + tNorm * 0.90);
      ctx.fillStyle = p.sun;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(sAng) * cr * 0.7, cy + Math.sin(sAng) * cr * 0.7, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = p.faint;
      ctx.font = "bold 9.5px ui-monospace, monospace";
      ctx.textAlign = "center";
      ctx.fillText("N", cx, cy - cr - 6);
      ctx.fillText(st.lang === "en" ? "MOVE CURSOR" : "MOVA O CURSOR", rx + rw * 0.5, ry + rh + 16);

      const hh = Math.floor(hour);
      const mm = Math.round((hour - hh) * 60);
      const mmStr = mm === 60 ? "00" : String(mm).padStart(2, "0");
      const hhStr = String(mm === 60 ? hh + 1 : hh).padStart(2, "0");
      const timeStr = st.lang === "en" ? (hhStr + ":" + mmStr) : (hhStr + "h" + mmStr);
      readoutEl.textContent = timeStr + " · Alt " + Math.round(altDeg) + "° · Az " + azDeg + "° · DLI " + fmtNum(dli);
    }

    function drawEnf(ctx, w, h, p, drift) {
      drawGrid(ctx, w, h, 22, p.grid);
      const padX = 24;
      const plotW = w - padX * 2;
      const midY = h * 0.52;

      ctx.strokeStyle = p.faint;
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX, midY - h * 0.25);
      ctx.lineTo(padX + plotW, midY - h * 0.25);
      ctx.stroke();
      ctx.setLineDash([]);

      const cutNorm = 0.605;
      ctx.strokeStyle = p.crimson;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(padX + cutNorm * plotW, 14);
      ctx.lineTo(padX + cutNorm * plotW, h - 22);
      ctx.stroke();

      ctx.strokeStyle = p.slate;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const t = i / 140;
        const px = padX + t * plotW;
        const base = Math.sin(t * 28 + drift * 2.5) * 9 + Math.cos(t * 7 + drift) * 5;
        const py = midY + 18 + base * 0.5;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i <= 160; i++) {
        const t = i / 160;
        const px = padX + t * plotW;
        const spike = Math.exp(-Math.pow((t - cutNorm) * 26, 2)) * (h * 0.36);
        const ripple = Math.sin(t * 36 + drift * 3.1) * 4.5 + Math.cos(t * 14 - drift) * 2.5;
        const py = midY + 16 + ripple - spike;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const cursorNorm = st.hovering && st.pointerX >= 0
        ? Math.max(0, Math.min(1, (st.pointerX - padX) / plotW))
        : cutNorm;
      const cx = padX + cursorNorm * plotW;
      const dist = Math.abs(cursorNorm - cutNorm);
      const dphi = 0.08 + Math.exp(-Math.pow(dist * 26, 2)) * 2.41;
      const sec = (cursorNorm * 4.0).toFixed(2);
      const zScore = (dphi / 0.384).toFixed(2);

      if (st.hovering) {
        ctx.strokeStyle = p.ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, 14);
        ctx.lineTo(cx, h - 22);
        ctx.stroke();
      }

      ctx.fillStyle = p.crimson;
      ctx.font = "bold 9.5px ui-monospace, monospace";
      ctx.textAlign = "right";
      ctx.fillText(st.lang === "en" ? "SPLICE 2.42 s" : "CORTE 2,42 s", padX + cutNorm * plotW - 6, 24);
      ctx.fillStyle = p.faint;
      ctx.textAlign = "left";
      ctx.fillText(st.lang === "en" ? "60 Hz ENF SIGNAL · HILBERT PHASE" : "SINAL ENF 60 Hz · FASE DE HILBERT", padX, h - 9);

      readoutEl.textContent = "t = " + fmtNum(sec) + " s · Δφ " + fmtNum(dphi.toFixed(2)) + " rad · z = " + fmtNum(zScore);
    }

    function drawPerf(ctx, w, h, p) {
      drawGrid(ctx, w, h, 22, p.grid);
      const isEn = st.lang === "en";
      const rows = [
        { label: "DP4a 720p (Vulkan)", val: 4.8, max: 42, unit: fmtNum("4.8") + " ms", accent: true },
        { label: "DP4a 1080p (Vulkan)", val: 10.6, max: 42, unit: fmtNum("10.6") + " ms", accent: true },
        { label: "FP16 1080p (Vulkan)", val: 18.4, max: 42, unit: fmtNum("18.4") + " ms", accent: false },
        { label: "FP32 1080p (ref.)", val: 41.2, max: 42, unit: fmtNum("41.2") + " ms", accent: false },
        { label: "StreamVByte AVX2", val: 22.15, max: 24, unit: fmtNum("22.15") + " GB/s", accent: true },
        { label: isEn ? "Scalar (14.31× slower)" : "Escalar (14,31× mais lento)", val: 1.55, max: 24, unit: fmtNum("1.55") + " GB/s", accent: false }
      ];

      const labelW = Math.min(182, w * 0.44);
      const barStart = labelW + 10;
      const barMaxW = w - barStart - 78;
      const topY = 20;
      const rowH = (h - 32) / rows.length;
      let hovered = -1;
      if (st.hovering && st.pointerY >= topY) {
        const idx = Math.floor((st.pointerY - topY) / rowH);
        if (idx >= 0 && idx < rows.length) hovered = idx;
      }

      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const y = topY + i * rowH;
        if (i === 4) {
          ctx.strokeStyle = p.rule;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(14, y - 3);
          ctx.lineTo(w - 14, y - 3);
          ctx.stroke();
        }
        if (hovered === i) {
          ctx.fillStyle = p.grid;
          ctx.fillRect(8, y, w - 16, rowH - 2);
        }
        ctx.fillStyle = hovered === i ? p.ink : p.muted;
        ctx.font = "10.5px ui-monospace, monospace";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText(r.label, 14, y + rowH * 0.48);

        const bw = Math.max(4, (r.val / r.max) * barMaxW);
        ctx.fillStyle = r.accent ? p.accent : p.slateSoft;
        ctx.fillRect(barStart, y + rowH * 0.28, bw, Math.max(8, rowH * 0.42));

        ctx.fillStyle = r.accent ? p.accent : p.ink;
        ctx.font = "bold 10px ui-monospace, monospace";
        ctx.textAlign = "right";
        ctx.fillText(r.unit, w - 14, y + rowH * 0.48);
      }

      if (hovered >= 0) {
        const item = rows[hovered];
        readoutEl.textContent = item.label + " → " + item.unit;
      } else {
        readoutEl.textContent = isEn ? "9 VRAM passes · 14.31× AVX2 throughput" : "9 passes VRAM · 14,31× throughput AVX2";
      }
    }

    function render(now) {
      if (!st.lastTs) st.lastTs = now;
      const dt = Math.min(0.05, (now - st.lastTs) / 1000);
      st.lastTs = now;

      if (!reduceMotion && !st.hovering) {
        st.phase = (st.phase + dt * 0.10) % 1;
      }

      const sized = sizeCanvas(canvas);
      const p = readPalette();
      sized.ctx.fillStyle = p.paperAlt;
      sized.ctx.fillRect(0, 0, sized.w, sized.h);

      if (st.mode === "sol") {
        const t = st.hovering && st.pointerX >= 0
          ? Math.max(0.02, Math.min(0.98, st.pointerX / sized.w))
          : 0.5 + 0.44 * Math.sin(st.phase * Math.PI * 2);
        drawSol(sized.ctx, sized.w, sized.h, p, t);
      } else if (st.mode === "enf") {
        drawEnf(sized.ctx, sized.w, sized.h, p, st.phase * Math.PI * 2);
      } else {
        drawPerf(sized.ctx, sized.w, sized.h, p);
      }

      if (!reduceMotion) {
        st.raf = window.requestAnimationFrame(render);
      }
    }

    function redrawOnce() {
      if (reduceMotion) {
        window.requestAnimationFrame(render);
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        st.mode = tab.dataset.heroMode;
        tabs.forEach(function (t) {
          t.setAttribute("aria-pressed", String(t === tab));
        });
        updateLinks();
        redrawOnce();
      });
    });

    canvas.addEventListener("pointermove", function (ev) {
      const rect = canvas.getBoundingClientRect();
      st.pointerX = ev.clientX - rect.left;
      st.pointerY = ev.clientY - rect.top;
      st.hovering = true;
      redrawOnce();
    });

    canvas.addEventListener("pointerleave", function () {
      st.hovering = false;
      redrawOnce();
    });

    updateLinks();
    st.raf = window.requestAnimationFrame(render);

    return {
      refresh: redrawOnce,
      setLang: function (nextLang) {
        st.lang = nextLang === "en" ? "en" : "pt";
        updateLinks();
        redrawOnce();
      }
    };
  }

  function createStackBar(canvas, segments, onSelect) {
    let hoveredIdx = -1;
    let activeKey = "";

    function draw() {
      const sized = sizeCanvas(canvas);
      const ctx = sized.ctx;
      const w = sized.w;
      const h = sized.h;
      const p = readPalette();
      const total = segments.reduce(function (acc, s) { return acc + s.count; }, 0) || 1;
      const gap = 2;
      const availW = Math.max(segments.length * 14, w - gap * Math.max(0, segments.length - 1));
      const minW = Math.min(18, Math.floor(availW / Math.max(1, segments.length)));

      // Reserve minimum visible clickable width for single-repo stacks, scaling larger bars proportionally.
      const widths = new Array(segments.length);
      let fixedSum = 0;
      let flexTotal = 0;
      for (let i = 0; i < segments.length; i++) {
        const raw = (segments[i].count / total) * availW;
        if (raw < minW) {
          widths[i] = minW;
          fixedSum += minW;
        } else {
          widths[i] = -1;
          flexTotal += segments[i].count;
        }
      }
      const remW = Math.max(0, availW - fixedSum);
      for (let i = 0; i < segments.length; i++) {
        if (widths[i] < 0) {
          widths[i] = flexTotal > 0 ? (segments[i].count / flexTotal) * remW : 0;
        }
      }

      ctx.fillStyle = p.paperAlt;
      ctx.fillRect(0, 0, w, h);

      let x = 0;
      for (let i = 0; i < segments.length; i++) {
        const seg = segments[i];
        const segW = i === segments.length - 1 ? Math.max(0, w - x) : widths[i];
        seg._x0 = x;
        seg._x1 = x + segW;
        const stInfo = getStackStyle(seg.key, p.isDark);
        ctx.fillStyle = stInfo.color;
        ctx.globalAlpha = (activeKey && activeKey !== seg.key) ? 0.25 : (hoveredIdx === i ? 0.85 : 1);
        ctx.fillRect(x, 0, Math.max(0, segW), h);
        x += segW + gap;
      }
      ctx.globalAlpha = 1;
    }

    canvas.addEventListener("pointermove", function (ev) {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      let found = -1;
      for (let i = 0; i < segments.length; i++) {
        if (px >= segments[i]._x0 && px <= segments[i]._x1) {
          found = i;
          break;
        }
      }
      if (found !== hoveredIdx) {
        hoveredIdx = found;
        draw();
      }
    });

    canvas.addEventListener("pointerleave", function () {
      hoveredIdx = -1;
      draw();
    });

    canvas.addEventListener("click", function (ev) {
      const rect = canvas.getBoundingClientRect();
      const px = ev.clientX - rect.left;
      for (let i = 0; i < segments.length; i++) {
        if (px >= segments[i]._x0 && px <= segments[i]._x1) {
          onSelect(segments[i].key);
          return;
        }
      }
    });

    draw();
    return {
      setActive: function (key) {
        activeKey = key || "";
        draw();
      },
      refresh: draw
    };
  }

  window.PORTFOLIO_VISUALS = Object.freeze({
    STACK_PALETTE: STACK_PALETTE,
    getStackStyle: getStackStyle,
    drawCardDiagram: drawCardDiagram,
    createHeroWorkbench: createHeroWorkbench,
    createStackBar: createStackBar
  });
})();
