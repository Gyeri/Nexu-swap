/* ============================================================
   NexusSwap — Utilities
   ============================================================ */

function formatUSD(n) {
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return '$' + n.toFixed(2);
}

function formatNumber(n, decimals = 4) {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return n.toLocaleString('en-US', { maximumFractionDigits: decimals });
  if (n < 0.0001 && n > 0) return '<0.0001';
  return n.toFixed(decimals);
}

function shortenAddress(addr) {
  return addr.slice(0, 6) + '...' + addr.slice(-4);
}

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function $(sel, ctx = document) { return ctx.querySelector(sel); }
function $$(sel, ctx = document) { return [...ctx.querySelectorAll(sel)]; }

function createElement(tag, cls, html) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (html) el.innerHTML = html;
  return el;
}

function getToken(symbol) {
  return TOKENS.find(t => t.symbol === symbol);
}

function getChain(id) {
  return CHAINS.find(c => c.id === id);
}

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/* Sparkline SVG */
function generateSparkline(positive = true) {
  const points = [];
  let y = 50;
  for (let x = 0; x <= 100; x += 5) {
    y += (Math.random() - (positive ? 0.4 : 0.6)) * 15;
    y = Math.max(10, Math.min(90, y));
    points.push(`${x},${y}`);
  }
  const color = positive ? '#10b981' : '#ef4444';
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="sparkline">
    <polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}
