const STORAGE_PAT = "adel_admin_pat";
const STORAGE_REPO = "adel_admin_repo";

const COLLECTIONS = [
  "_etc",
  "_code",
  "_album",
  "_comics",
  "_farsi",
  "_silent_libretto",
  "_posts",
];

const state = {
  token: sessionStorage.getItem(STORAGE_PAT) || "",
  repo: sessionStorage.getItem(STORAGE_REPO) || "adelbordbari/adelbordbari.github.io",
  branch: "master",
  user: null,
  posts: [],
  selectedPath: null,
  currentSha: null,
  statusFilter: "all",
  slugTouched: false,
  contentCache: new Map(),
};

const dom = {};

function cacheDom() {
  const ids = [
    "auth-view", "workspace-view", "auth-form", "pat-input", "repo-input", "auth-error",
    "btn-login", "btn-logout", "repo-label", "user-badge", "filter-collection", "search-posts",
    "post-list", "btn-new-post", "btn-refresh", "editor-empty", "editor-form", "editor-error",
    "file-path-display", "status-badge", "btn-delete", "btn-save", "post-title", "post-collection",
    "post-date", "post-slug", "post-lang", "post-cover", "post-artist", "post-draft",
    "post-body", "md-preview",
  ];
  for (const id of ids) {
    dom[id] = document.getElementById(id);
  }
  dom.tabBtns = document.querySelectorAll(".tab-btn");
  dom.mdToolBtns = document.querySelectorAll(".tool-btn");
}

function encodeUtf8Base64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64Utf8(base64) {
  const binString = atob(base64.replace(/\s/g, ""));
  const bytes = Uint8Array.from(binString, (m) => m.codePointAt(0));
  return new TextDecoder("utf-8").decode(bytes);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function sanitizeHtml(html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const blocked = new Set(["SCRIPT", "IFRAME", "OBJECT", "EMBED", "STYLE", "LINK", "META"]);
  const walker = document.createTreeWalker(template.content, NodeFilter.SHOW_ELEMENT);
  const toRemove = [];
  let node;
  while ((node = walker.nextNode())) {
    if (blocked.has(node.tagName)) {
      toRemove.push(node);
      continue;
    }
    for (const attr of Array.from(node.attributes)) {
      if (attr.name.startsWith("on")) {
        node.removeAttribute(attr.name);
      } else if ((attr.name === "href" || attr.name === "src") && /^\s*javascript:/i.test(attr.value)) {
        node.removeAttribute(attr.name);
      }
    }
  }
  toRemove.forEach((el) => el.remove());
  return template.innerHTML;
}

async function ghFetch(endpoint, options = {}) {
  const url = endpoint.startsWith("http")
    ? endpoint
    : `https://api.github.com/repos/${state.repo}${endpoint}`;
  const headers = {
    Accept: "application/vnd.github.v3+json",
    Authorization: `token ${state.token}`,
    ...(options.headers || {}),
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    let msg = `GitHub API Error (${res.status})`;
    try {
      const errData = await res.json();
      if (errData.message) msg += `: ${errData.message}`;
    } catch (_) {}
    throw new Error(msg);
  }
  return res.json();
}
function parseYamlFrontmatter(content) {
  if (!content.startsWith("---")) return { metadata: {}, body: content };
  const endIdx = content.indexOf("\n---", 3);
  if (endIdx === -1) return { metadata: {}, body: content };
  const yamlText = content.slice(3, endIdx).trim();
  const body = content.slice(endIdx + 4).replace(/^\r?\n/, "");
  const metadata = {};
  yamlText.split("\n").forEach((line) => {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) return;
    const key = line.slice(0, colonIdx).trim();
    let val = line.slice(colonIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    } else if (val === "true") val = true;
    else if (val === "false") val = false;
    metadata[key] = val;
  });
  return { metadata, body };
}

function stringifyYamlFrontmatter(metadata, body) {
  const lines = ["---"];
  for (const [key, val] of Object.entries(metadata)) {
    if (val === undefined || val === null || val === "") continue;
    if (typeof val === "boolean") lines.push(`${key}: ${val}`);
    else if (typeof val === "string" && (val.includes(":") || val.includes("#") || val.includes('"'))) lines.push(`${key}: "${val.replace(/"/g, '\\"')}"`);
    else lines.push(`${key}: "${val}"`);
  }
  lines.push("---", "");
  return lines.join("\n") + body;
}

function slugify(text) {
  return String(text || "").toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}

function parseFilename(path) {
  const parts = path.split("/");
  const collection = parts.length > 1 ? parts[0] : "_posts";
  const filename = parts[parts.length - 1];
  const dateMatch = filename.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
  return dateMatch ? { collection, date: dateMatch[1], slug: dateMatch[2] } : { collection, date: new Date().toISOString().slice(0, 10), slug: filename.replace(/\.md$/, "") };
}

function formatInline(text) {
  return String(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img alt="$1" src="$2">')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function renderMarkdown(md) {
  let raw = String(md || "").trim();
  if (!raw) return '<p class="muted">Preview will appear here...</p>';
  const lines = raw.split("\n");
  const html = [];
  let inCode = false, codeLines = [], inUl = false, inOl = false, paragraph = [];
  const flushPara = () => { if (paragraph.length) { html.push(`<p>${formatInline(paragraph.join(" "))}</p>`); paragraph = []; } };
  const closeLists = () => { if (inUl) { html.push("</ul>"); inUl = false; } if (inOl) { html.push("</ol>"); inOl = false; } };

  for (const line of lines) {
    if (line.startsWith("```")) {
      flushPara(); closeLists();
      if (inCode) { html.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`); codeLines = []; inCode = false; }
      else inCode = true;
      continue;
    }
    if (inCode) { codeLines.push(line); continue; }
    const hMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (hMatch) { flushPara(); closeLists(); html.push(`<h${hMatch[1].length}>${formatInline(hMatch[2])}</h${hMatch[1].length}>`); continue; }
    if (/^\s*---+\s*$/.test(line)) { flushPara(); closeLists(); html.push("<hr>"); continue; }
    const ulMatch = line.match(/^\s*[-*+]\s+(.*)$/);
    if (ulMatch) { flushPara(); if (inOl) { html.push("</ol>"); inOl = false; } if (!inUl) { html.push("<ul>"); inUl = true; } html.push(`<li>${formatInline(ulMatch[1])}</li>`); continue; }
    const olMatch = line.match(/^\s*\d+\.\s+(.*)$/);
    if (olMatch) { flushPara(); if (inUl) { html.push("</ul>"); inUl = false; } if (!inOl) { html.push("<ol>"); inOl = true; } html.push(`<li>${formatInline(olMatch[1])}</li>`); continue; }
    if (/^\s*>\s?/.test(line)) { flushPara(); closeLists(); html.push(`<blockquote>${formatInline(line.replace(/^\s*>\s?/, ""))}</blockquote>`); continue; }
    if (line.trim() === "") { flushPara(); closeLists(); continue; }
    paragraph.push(line);
  }
  flushPara(); closeLists();
  if (inCode && codeLines.length) html.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
  return sanitizeHtml(html.join("\n"));
}

function updatePreview() {
  if (!dom["md-preview"]) return;
  dom["md-preview"].innerHTML = renderMarkdown(dom["post-body"].value);
  
  const lang = dom["post-lang"].value;
  const isRtl = lang === "fa" || lang === "ar" || lang === "he";
  dom["md-preview"].dir = isRtl ? "rtl" : "ltr";
  dom["md-preview"].lang = lang;
  dom["post-body"].dir = isRtl ? "rtl" : "ltr";
  dom["post-body"].lang = lang;

  updatePathPreview();
}

function updatePathPreview() {
  if (!dom["post-title"] || !dom["file-path-display"]) return;
  const col = dom["post-collection"].value;
  const dt = dom["post-date"].value || new Date().toISOString().slice(0, 10);
  const slug = dom["post-slug"].value || "untitled";
  const path = col === "_posts" ? `${dt}-${slug}.md` : `${col}/${dt}-${slug}.md`;

  dom["file-path-display"].textContent = path;
  if (dom["post-draft"].checked) {
    dom["status-badge"].hidden = false;
    dom["status-badge"].textContent = "Draft";
  } else {
    dom["status-badge"].hidden = true;
  }
}

function renderPostList() {
  if (!dom["post-list"]) return;
  const colFilter = dom["filter-collection"].value;
  const query = dom["search-posts"].value.toLowerCase().trim();

  const filtered = state.posts.filter((p) => {
    if (colFilter !== "all" && p.collection !== colFilter) return false;
    if (state.statusFilter === "published" && p.isDraft) return false;
    if (state.statusFilter === "draft" && !p.isDraft) return false;
    if (query && !p.title.toLowerCase().includes(query) && !p.path.toLowerCase().includes(query)) return false;
    return true;
  });

  if (!filtered.length) {
    dom["post-list"].innerHTML = '<div class="empty-state">No matching entries.</div>';
    return;
  }

  dom["post-list"].innerHTML = filtered
    .map(
      (p) => `
    <div class="post-item ${state.selectedPath === p.path ? "selected" : ""}" data-path="${escapeHtml(p.path)}">
      <div class="post-item-title">${escapeHtml(p.title)}</div>
      <div class="post-item-meta">
        <span>${escapeHtml(p.date)} · ${escapeHtml(p.collection)}</span>
        ${p.isDraft ? "<span>Draft</span>" : ""}
      </div>
    </div>`
    )
    .join("");
}

async function loadAllPosts() {
  dom["post-list"].innerHTML = '<div class="empty-state">Loading entries...</div>';
  state.posts = [];
  state.contentCache.clear();

  for (const col of COLLECTIONS) {
    try {
      const items = await ghFetch(`/contents/${col}?ref=${state.branch}`);
      if (!Array.isArray(items)) continue;

      await Promise.all(
        items
          .filter((item) => item.name.endsWith(".md"))
          .map(async (item) => {
            try {
              const fileData = await ghFetch(`/contents/${item.path}?ref=${state.branch}`);
              const rawContent = decodeBase64Utf8(fileData.content);
              const { metadata } = parseYamlFrontmatter(rawContent);
              const meta = parseFilename(item.path);
              state.contentCache.set(item.path, { sha: fileData.sha, rawContent, metadata });
              state.posts.push({
                path: item.path,
                sha: fileData.sha,
                collection: meta.collection,
                date: meta.date,
                slug: meta.slug,
                title: metadata.title || meta.slug.replace(/-/g, " "),
                isDraft: metadata.published === false,
              });
            } catch (_) {}
          })
      );
    } catch (err) {
      console.warn(`Could not list ${col}:`, err);
    }
  }

  state.posts.sort((a, b) => b.date.localeCompare(a.date));
  renderPostList();
}

function showEditor(show) {
  dom["editor-empty"].hidden = show;
  dom["editor-form"].hidden = !show;
}

function newPost() {
  state.selectedPath = null;
  state.currentSha = null;
  state.slugTouched = false;

  dom["editor-form"].reset();
  dom["post-date"].value = new Date().toISOString().slice(0, 10);
  dom["post-collection"].value =
    dom["filter-collection"].value !== "all" ? dom["filter-collection"].value : "_etc";
  dom["post-draft"].checked = false;
  dom["btn-delete"].hidden = true;
  dom["editor-error"].hidden = true;

  showEditor(true);
  updatePreview();
  renderPostList();
  dom["post-title"].focus();
}

async function selectPost(path) {
  try {
    let cached = state.contentCache.get(path);
    if (!cached) {
      const fileData = await ghFetch(`/contents/${path}?ref=${state.branch}`);
      const rawContent = decodeBase64Utf8(fileData.content);
      cached = { sha: fileData.sha, rawContent };
    }
    const { metadata, body } = parseYamlFrontmatter(cached.rawContent);
    const fMeta = parseFilename(path);

    state.selectedPath = path;
    state.currentSha = cached.sha;
    state.slugTouched = true;

    dom["post-title"].value = metadata.title || fMeta.slug.replace(/-/g, " ");
    dom["post-collection"].value = fMeta.collection;
    dom["post-date"].value = fMeta.date;
    dom["post-slug"].value = fMeta.slug;
    dom["post-lang"].value = metadata.lang || "en";
    dom["post-cover"].value = metadata.cover || "";
    dom["post-artist"].value = metadata.artist || "";
    dom["post-draft"].checked = metadata.published === false;
    dom["post-body"].value = body;

    dom["btn-delete"].hidden = false;
    dom["editor-error"].hidden = true;

    showEditor(true);
    updatePreview();
    renderPostList();
  } catch (err) {
    dom["editor-error"].textContent = err.message;
    dom["editor-error"].hidden = false;
  }
}
async function savePost(ev) {
  if (ev) ev.preventDefault();
  if (!state.token) return;

  dom["btn-save"].disabled = true;
  dom["editor-error"].hidden = true;

  try {
    const col = dom["post-collection"].value;
    const dt = dom["post-date"].value;
    const slug = dom["post-slug"].value;
    const title = dom["post-title"].value.trim();
    const isDraft = dom["post-draft"].checked;
    const lang = dom["post-lang"].value;
    const cover = dom["post-cover"].value.trim();
    const artist = dom["post-artist"].value.trim();

    const filename = col === "_posts" ? `${dt}-${slug}.md` : `${col}/${dt}-${slug}.md`;

    const metadata = {
      title,
      layout: "post",
      lang,
    };
    if (isDraft) metadata.published = false;
    if (cover) metadata.cover = cover;
    if (artist) metadata.artist = artist;

    const fullContent = stringifyYamlFrontmatter(metadata, dom["post-body"].value);
    const b64Content = encodeUtf8Base64(fullContent);

    const payload = {
      message: `${state.selectedPath ? "Update" : "Create"} post: ${title} (${isDraft ? "draft" : "published"})`,
      content: b64Content,
      branch: state.branch,
    };
    if (state.currentSha) {
      payload.sha = state.currentSha;
    }

    const result = await ghFetch(`/contents/${filename}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });

    state.selectedPath = result.content.path;
    state.currentSha = result.content.sha;
    dom["btn-delete"].hidden = false;

    await loadAllPosts();
    updatePreview();
  } catch (err) {
    dom["editor-error"].textContent = err.message;
    dom["editor-error"].hidden = false;
  } finally {
    dom["btn-save"].disabled = false;
  }
}

async function deletePost() {
  if (!state.selectedPath || !state.currentSha) return;
  if (!confirm(`Delete "${state.selectedPath}"? This cannot be undone.`)) return;

  dom["btn-delete"].disabled = true;
  try {
    await ghFetch(`/contents/${state.selectedPath}`, {
      method: "DELETE",
      body: JSON.stringify({
        message: `Delete post: ${state.selectedPath}`,
        sha: state.currentSha,
        branch: state.branch,
      }),
    });
    newPost();
    await loadAllPosts();
  } catch (err) {
    dom["editor-error"].textContent = err.message;
    dom["editor-error"].hidden = false;
  } finally {
    dom["btn-delete"].disabled = false;
  }
}

async function handleLogin(ev) {
  ev.preventDefault();
  const pat = dom["pat-input"].value.trim();
  const repo = dom["repo-input"].value.trim();

  if (!pat || !repo) return;

  dom["btn-login"].disabled = true;
  dom["auth-error"].hidden = true;

  try {
    const res = await fetch("https://api.github.com/user", {
      headers: {
        Authorization: `token ${pat}`,
        Accept: "application/vnd.github.v3+json",
      },
    });
    if (!res.ok) throw new Error("Invalid GitHub token.");
    const user = await res.json();

    const repoRes = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: {
        Authorization: `token ${pat}`,
        Accept: "application/vnd.github.v3+json",
      },
    });
    if (!repoRes.ok) throw new Error("Cannot access repository with this token.");
    const repoData = await repoRes.json();

    state.token = pat;
    state.repo = repo;
    state.branch = repoData.default_branch || "master";
    state.user = user;

    sessionStorage.setItem(STORAGE_PAT, state.token);
    sessionStorage.setItem(STORAGE_REPO, state.repo);

    dom["repo-label"].textContent = state.repo;
    dom["repo-label"].hidden = false;
    dom["user-badge"].textContent = `@${state.user.login}`;
    dom["btn-logout"].hidden = false;
    dom["auth-view"].hidden = true;
    dom["workspace-view"].hidden = false;

    await loadAllPosts();
  } catch (err) {
    dom["auth-error"].textContent = err.message;
    dom["auth-error"].hidden = false;
  } finally {
    dom["btn-login"].disabled = false;
  }
}

function handleLogout() {
  sessionStorage.removeItem(STORAGE_PAT);
  sessionStorage.removeItem(STORAGE_REPO);
  window.location.reload();
}

function insertMdFormat(type) {
  const ta = dom["post-body"];
  const start = ta.selectionStart;
  const end = ta.selectionEnd;
  const text = ta.value.slice(start, end);
  let formatted = "";

  switch (type) {
    case "h2": formatted = `\n## ${text || "Heading"}\n`; break;
    case "bold": formatted = `**${text || "bold text"}**`; break;
    case "italic": formatted = `*${text || "italic text"}*`; break;
    case "quote": formatted = `\n> ${text || "Quote"}\n`; break;
    case "code": formatted = `\n\`\`\`\n${text || "code"}\n\`\`\`\n`; break;
    case "link": formatted = `[${text || "link text"}](https://)`; break;
    case "ul": formatted = `\n- ${text || "List item"}\n`; break;
    default: return;
  }

  ta.setRangeText(formatted, start, end, "end");
  updatePreview();
}

function bindEvents() {
  dom["auth-form"].addEventListener("submit", handleLogin);
  dom["btn-logout"].addEventListener("click", handleLogout);
  dom["btn-new-post"].addEventListener("click", newPost);
  dom["btn-refresh"].addEventListener("click", loadAllPosts);
  dom["editor-form"].addEventListener("submit", savePost);
  dom["btn-delete"].addEventListener("click", deletePost);

  dom["filter-collection"].addEventListener("change", renderPostList);
  dom["search-posts"].addEventListener("input", renderPostList);

  dom.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      dom.tabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.statusFilter = btn.dataset.status;
      renderPostList();
    });
  });

  dom["post-list"].addEventListener("click", (e) => {
    const item = e.target.closest(".post-item");
    if (item) selectPost(item.dataset.path);
  });

  dom["post-body"].addEventListener("input", updatePreview);
  dom["post-title"].addEventListener("input", () => {
    if (!state.slugTouched) {
      dom["post-slug"].value = slugify(dom["post-title"].value);
    }
    updatePreview();
  });
  dom["post-slug"].addEventListener("input", () => {
    state.slugTouched = true;
    updatePreview();
  });
  dom["post-collection"].addEventListener("change", updatePreview);
  dom["post-date"].addEventListener("change", updatePreview);
  dom["post-draft"].addEventListener("change", updatePreview);

  dom.mdToolBtns.forEach((btn) => {
    btn.addEventListener("click", () => insertMdFormat(btn.dataset.md));
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
      e.preventDefault();
      if (!dom["editor-form"].hidden) savePost();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  cacheDom();
  bindEvents();
  if (state.token && state.repo) {
    dom["pat-input"].value = state.token;
    dom["repo-input"].value = state.repo;
    dom["auth-form"].requestSubmit();
  }
});
