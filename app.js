"use strict";
const CFG = window.SHANZ_CONFIG || {};
const $ = (s, el) => (el || document).querySelector(s);
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CHANNEL = (CFG.socials && CFG.socials.whatsapp) || "https://whatsapp.com/channel/0029Vb9A26Y9Gv7RTyhVxL3T";

const ICONS = {
  logo: '<polyline points="8 6 3 12 8 18"/><polyline points="16 6 21 12 16 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><line x1="16.5" y1="16.5" x2="21" y2="21"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
  download: '<path d="M12 3v12"/><polyline points="6 10 12 16 18 10"/><path d="M4 21h16"/>',
  back: '<line x1="20" y1="12" x2="4" y2="12"/><polyline points="10 6 4 12 10 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5Z"/>',
};
const svg = (n) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ""}</svg>`;

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2000);
}
function copyText(text, okMsg) {
  const done = () => toast(okMsg || "Tersalin.");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else fallbackCopy(text, done);
}
function fallbackCopy(text, done) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); done(); } catch (e) { toast("Gagal menyalin."); }
  ta.remove();
}

function highlight(code) {
  const re = /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|if|else|for|while|new|class|async|await|throw|typeof|of|in|true|false|null|undefined|this|export|import|default)\b|\b(\d+(?:\.\d+)?)\b/g;
  let out = "", last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? "tok-c" : m[2] ? "tok-s" : m[3] ? "tok-k" : "tok-n";
    out += '<span class="' + cls + '">' + esc(m[0]) + "</span>";
    last = m.index + m[0].length;
  }
  return out + esc(code.slice(last));
}

function themeIcon() {
  return document.documentElement.dataset.theme === "dark" ? svg("sun") : svg("moon");
}
function toggleTheme() {
  const cur = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = cur === "dark" ? "light" : "dark";
  const b = $("#theme-btn");
  if (b) b.innerHTML = themeIcon();
}

function header() {
  return `
  <div class="top">
    <div class="brand">
      <span class="logo">${svg("logo")}</span>
      <span>${esc(CFG.siteName || "Shanz Code")}<br><small>arsip script</small></span>
    </div>
    <div class="top-actions">
      <a class="link-chip" href="${esc(CHANNEL)}" target="_blank" rel="noopener">${svg("chat")} Channel</a>
      <button class="iconbtn" id="theme-btn" type="button" aria-label="Ganti tema">${themeIcon()}</button>
    </div>
  </div>`;
}
function footer() {
  return `
  <div class="foot">
    <span>Credit: <b>${esc(CFG.ownerName || "Shanz")}</b> · <a href="${esc(CHANNEL)}" target="_blank" rel="noopener">WhatsApp Channel</a></span>
    <span>${esc(CFG.tagline || "")}</span>
  </div>`;
}

function bindHeader() {
  const b = $("#theme-btn");
  if (b) b.addEventListener("click", toggleTheme);
}

let SNIPPETS = [];

function loadSnippets() {
  return fetch("snippets.json", { cache: "no-store" }).then((r) => {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  });
}

function snippetCard(s) {
  return `
  <a class="card" href="?code=${encodeURIComponent(s.id)}">
    <div class="card-top">
      <span class="tag">${esc(s.category || "Script")}</span>
      <span class="lang">${esc(s.language || "")}</span>
    </div>
    <h3>${esc(s.title)}</h3>
    <p class="desc">${esc(s.description || "")}</p>
    <div class="meta">
      <span class="mchip">${esc(s.codeLines || 0)} baris</span>
      <span class="mchip">${Math.round((s.codeBytes || 0) / 1024)} KB</span>
      ${(s.tags || []).slice(0, 2).map((t) => `<span class="mchip">#${esc(t)}</span>`).join("")}
    </div>
    <span class="btn ghost full" style="margin-top:6px">${svg("copy")} Buka kode</span>
  </a>`;
}

function renderHome() {
  document.title = (CFG.siteName || "Shanz Code") + " — Arsip Script";
  const cats = ["All", ...Array.from(new Set(SNIPPETS.map((s) => s.category || "Script")))];
  $("#app").innerHTML = `
  ${header()}
  <div class="wrap" id="main">
    <section class="hero">
      <div class="eyebrow">Arsip Script</div>
      <h1>${esc(CFG.siteName || "Shanz Code")}</h1>
      <p>${esc(CFG.tagline || "")} Cari script, buka kodenya, lalu salin atau download.</p>
      <div class="stats">
        <div class="stat"><b>${SNIPPETS.length}</b><span>script</span></div>
        <div class="stat"><b>${cats.length - 1}</b><span>kategori</span></div>
        <div class="stat"><b>${SNIPPETS.reduce((a, s) => a + (s.codeLines || 0), 0).toLocaleString("id-ID")}</b><span>baris kode</span></div>
      </div>
    </section>
    <div class="toolbar">
      <div class="search">${svg("search")}<input id="q" type="search" placeholder="Cari judul, tag, deskripsi..." autocomplete="off"></div>
      <div class="pills" id="pills">${cats.map((c, i) => `<button class="pill${i === 0 ? " active" : ""}" type="button" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
    </div>
    <div class="result-count" id="count"></div>
    <div class="grid" id="grid"></div>
  </div>
  ${footer()}`;
  bindHeader();

  let activeCat = "All";
  const grid = $("#grid"), count = $("#count"), q = $("#q");

  function apply() {
    const query = q.value.trim().toLowerCase();
    const rows = SNIPPETS.filter((s) => {
      if (activeCat !== "All" && (s.category || "Script") !== activeCat) return false;
      if (!query) return true;
      return [s.title, s.description, (s.tags || []).join(" "), s.fileName, s.category, s.language]
        .join(" ").toLowerCase().includes(query);
    });
    count.textContent = rows.length + " script ditemukan";
    grid.innerHTML = rows.length ? rows.map(snippetCard).join("") : `<div class="empty">Tidak ada script yang cocok. Coba kata kunci lain.</div>`;
  }
  q.addEventListener("input", apply);
  $("#pills").addEventListener("click", (e) => {
    const b = e.target.closest(".pill");
    if (!b) return;
    activeCat = b.dataset.cat;
    document.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === b));
    apply();
  });
  apply();
}

async function renderViewer(id) {
  const s = SNIPPETS.find((x) => x.id === id);
  if (!s) {
    $("#app").innerHTML = header() + `<div class="wrap"><div class="empty">Script tidak ditemukan. <a href="./">Kembali ke katalog</a></div></div>` + footer();
    bindHeader();
    return;
  }
  document.title = s.title + " — " + (CFG.siteName || "Shanz Code");
  const url = "snippets/" + encodeURIComponent(s.fileName);
  $("#app").innerHTML = `
  ${header()}
  <div class="wrap" id="main">
    <a class="back-link" href="./">${svg("back")} Semua script</a>
    <div class="viewer">
      <div class="detail-head">
        <div>
          <span class="tag">${esc(s.category || "Script")}</span>
          <h2>${esc(s.title)}</h2>
          <p class="detail-desc">${esc(s.description || "")}</p>
        </div>
        <div class="detail-actions">
          <button class="btn" id="copy-btn" type="button">${svg("copy")} Copy kode</button>
          <a class="btn ghost" href="${url}" download>${svg("download")} Download</a>
        </div>
      </div>
      <div class="code-frame">
        <div class="code-bar">
          <span class="fname">${esc(s.fileName)}</span>
          <span id="code-meta">memuat…</span>
        </div>
        <div class="code-body" id="code-body"><div class="empty" style="border:0">Memuat kode…</div></div>
      </div>
      <div class="card" style="margin-top:16px">
        <div class="meta">
          <span class="mchip">${esc(s.author || CFG.ownerName || "Shanz")}</span>
          <span class="mchip">${esc(s.createdAt || "")}</span>
          <span class="mchip">${esc(s.language || "")}</span>
          ${(s.tags || []).map((t) => `<span class="mchip">#${esc(t)}</span>`).join("")}
        </div>
      </div>
    </div>
  </div>
  ${footer()}`;
  bindHeader();

  let raw = "";
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    raw = await res.text();
  } catch (e) {
    $("#code-body").innerHTML = `<div class="empty" style="border:0">Gagal memuat kode: ${esc(e.message || e)}</div>`;
    return;
  }
  const lines = raw.split("\n");
  const max = 4000;
  $("#code-body").innerHTML = lines.slice(0, max).map((line, i) =>
    `<div class="ln"><span class="no">${String(i + 1).padStart(4, " ")}</span><span class="tx">${highlight(line)}</span></div>`).join("");
  $("#code-meta").textContent = (raw.length / 1024).toFixed(1) + " KB · " + lines.length + " baris" + (lines.length > max ? " (tampil " + max + ")" : "");

  $("#copy-btn").addEventListener("click", () => copyText(raw, "Kode tersalin (" + (raw.length / 1024).toFixed(1) + " KB)."));
}

async function boot() {
  try {
    SNIPPETS = await loadSnippets();
  } catch (e) {
    $("#app").innerHTML = header() + `<div class="wrap"><div class="empty">Gagal memuat daftar script: ${esc(e.message || e)}</div></div>` + footer();
    bindHeader();
    return;
  }
  const id = new URLSearchParams(location.search).get("code");
  if (id) renderViewer(id);
  else renderHome();
}
boot();
