#!/usr/bin/env node
/**
 * 生成 README 用的界面截图：打开编辑器，载入一张示例图（斜面受力分析），截取整个窗口。
 * 依赖 Edge 无头模式 + DevTools 协议，无额外依赖。
 *
 * 用法（先启动开发服务器）：
 *   pnpm dev
 *   node tools/make-screenshot.mjs [页面地址] [输出路径]
 * 默认：https://localhost:3010/index.html → doc/media/screenshot.png
 */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const URL_ = process.argv[2] ?? 'https://localhost:3010/index.html';
const OUT = process.argv[3] ?? 'doc/media/screenshot.png';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 9334;
const W = 1280;
const H = 800;

/* ---------- 示例图：30° 斜面上的物块受力分析 ---------- */

const base = (o) => ({
  id: Math.random().toString(36).slice(2, 10), kind: 'rect', x: 0, y: 0, w: 0, h: 0, rot: 0,
  stroke: '#000000', strokeWidth: 1.5, dash: 'solid', fill: null, opacity: 1, layer: 'L1', ...o,
});
const pts = (s, p) => {
  const xs = p.map((q) => q[0]);
  const ys = p.map((q) => q[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  return { ...s, x: x0, y: y0, w: Math.max(...xs) - x0, h: Math.max(...ys) - y0, points: p.map(([x, y]) => [x - x0, y - y0]) };
};
/** 估算文字框尺寸（截图脚本不依赖 DOM 测量） */
const text = (t) => {
  const size = t.fontSize ?? 20;
  const lines = t.text.split('\n');
  const w = Math.max(...lines.map((l) => l.replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_]/g, '').length * size * 0.5));
  return base({ ...t, kind: 'text', w: Math.max(w, size), h: lines.length * size * 1.25 });
};

const GROUND = 400;
const shapes = [
  // 地面 + 斜线阴影
  base({ kind: 'rect', x: 40, y: GROUND, w: 720, h: 16, strokeWidth: 0, fill: '#000000', fillType: 'hatch' }),
  pts(base({ kind: 'line', strokeWidth: 2 }), [[40, GROUND], [760, GROUND]]),
  // 斜面（闭合多边形）
  pts(base({ kind: 'path', closed: true, fill: '#dbeafe' }), [[60, GROUND], [660, GROUND], [660, 54]]),
  // 物块
  base({ kind: 'rect', x: 285, y: 216, w: 90, h: 56, rot: -30, fill: '#fde68a' }),
  // 重力
  pts(base({ kind: 'line', stroke: '#dc2626', strokeWidth: 2, arrowEnd: 'tri' }), [[330, 244], [330, 352]]),
  // 支持力
  pts(base({ kind: 'line', stroke: '#2563eb', strokeWidth: 2, arrowEnd: 'stealth' }), [[330, 244], [275, 149]]),
  // 摩擦力
  pts(base({ kind: 'line', strokeWidth: 1.5, dash: 'dashed', arrowEnd: 'open' }), [[330, 244], [402, 202]]),
  // 小球（渐变填充）
  base({ kind: 'ellipse', x: 672, y: 306, w: 76, h: 76, fill: '#ef4444', fillType: 'grad' }),
  // 标注
  text({ x: 238, y: 92, text: '\\vec{F}_N', math: true, color: '#2563eb' }),
  text({ x: 342, y: 300, text: 'mg', math: true, color: '#dc2626' }),
  text({ x: 356, y: 176, text: 'f', math: true }),
  text({ x: 596, y: 352, text: '\\theta = 30^\\circ', math: true, fontSize: 18 }),
  text({ x: 690, y: 40, text: 'E_k = \\frac{1}{2}mv^2', math: true, fontSize: 18 }),
];

const doc = { format: 'epure', version: 2, shapes, layers: [{ id: 'L1', name: '图层 1', visible: true, locked: false }] };
const tmp = mkdtempSync(join(tmpdir(), 'epure-shot-'));
const sample = join(tmp, 'sample.epure.json');
writeFileSync(sample, JSON.stringify(doc));

/* ---------- 驱动 Edge ---------- */

const edge = spawn(EDGE, [
  '--headless=new', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--window-size=${W},${H}`,
  `--user-data-dir=${join(tmpdir(), 'epure-shot-profile')}`, 'about:blank',
], { stdio: 'ignore' });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
let seq = 0;
const pending = new Map();
const send = (method, params = {}) => {
  const id = ++seq;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
};
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
  return r.result.value;
};

try {
  let target;
  for (let i = 0; i < 40 && !target; i++) {
    await sleep(250);
    try {
      target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page');
    } catch { /* Edge 尚未就绪 */ }
  }
  if (!target) throw new Error('无法连接 Edge');
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id);
      pending.delete(m.id);
      m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result);
    }
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('DOM.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: URL_ });
  await sleep(1500);

  // 通过“打开”文件输入载入示例图
  const { root } = await send('DOM.getDocument', { depth: -1 });
  const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: '#file' });
  await send('DOM.setFileInputFiles', { nodeId, files: [sample] });
  await sleep(1200);
  const count = await evaluate(`document.querySelectorAll('#content > g[data-id]').length`);
  if (count !== shapes.length) throw new Error(`示例图未完整载入：${count}/${shapes.length}`);

  // 选中物块：右侧显示属性面板，画布上显示手柄与关键点
  const block = await evaluate(`(() => {
    const r = [...document.querySelectorAll('#content rect')].find((e) => e.getAttribute('fill') === '#fde68a');
    const b = r.getBoundingClientRect();
    // 取物块内部偏左下的一点，避开压在物块上的摩擦力线（顶层的线段会被优先选中）
    return { x: b.left + b.width * 0.32, y: b.top + b.height * 0.68 };
  })()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: block.x, y: block.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: block.x, y: block.y, button: 'left', buttons: 1, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: block.x, y: block.y, button: 'left', buttons: 0, clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 4, y: 4 }); // 移开鼠标，避免悬停提示
  await sleep(300);

  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: false });
  await sleep(400);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, Buffer.from(shot.data, 'base64'));
  console.log(`已生成 ${OUT}（${count} 个对象，${W * 2}x${H * 2}）`);
} catch (err) {
  console.error('生成失败：', err.message);
  process.exitCode = 1;
} finally {
  try { ws?.close(); } catch { /* 忽略 */ }
  edge.kill();
}
