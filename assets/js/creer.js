/* WikiRepair — éditeur de page produit (démonstration, rien n’est envoyé). */
(() => {
  "use strict";
  const editor = document.getElementById("editor");
  const plan = document.getElementById("plan");
  const addBlockBtn = document.getElementById("add-block");
  const toast = (m) => window.wikiToast && window.wikiToast(m);
  let activeId = "b-3";
  let uid = 10;

  const chapters = () => [...editor.querySelectorAll(".block.chapter")];
  const titleOf = (b) => {
    const h = b.querySelector("h3").cloneNode(true);
    h.querySelector(".n")?.remove();
    return h.textContent.trim() || "Chapitre sans titre";
  };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function refresh() {
    chapters().forEach((b, i) => { b.querySelector(".n").textContent = String(i + 1).padStart(2, "0"); });
    let html = `<li><a href="#b-intro" data-id="b-intro"${activeId === "b-intro" ? ' class="active"' : ""}>Introduction</a></li>`;
    chapters().forEach((b) => {
      const n = b.querySelector(".n").textContent;
      html += `<li><a href="#${b.id}" data-id="${b.id}"${activeId === b.id ? ' class="active"' : ""}>${n} ${esc(titleOf(b))}</a></li>`;
      const kinds = [...b.querySelectorAll(".media-block .kind")].map((k) => k.textContent.split("·")[0].trim().toLowerCase());
      if (kinds.length) {
        const label = [...new Set(kinds.map((k) => (k.startsWith("vid") ? "vidéo" : k.startsWith("rés") || k.startsWith("res") || k.startsWith("guid") ? "modèle IA" : "image")))];
        html += `<li class="sub"><a href="#${b.id}" data-id="${b.id}">${label.map((l, i) => (i ? l : l[0].toUpperCase() + l.slice(1))).join(" · ")}</a></li>`;
      }
    });
    html += `<li><a href="#s3">Sources et références</a></li>`;
    plan.innerHTML = html;
  }

  function setActive(id) {
    if (id === activeId) return;
    activeId = id;
    plan.querySelectorAll("a").forEach((a) => a.classList.toggle("active", a.dataset.id === id && !a.parentElement.classList.contains("sub")));
  }

  editor.addEventListener("focusin", (e) => {
    const b = e.target.closest(".block");
    if (b) setActive(b.id);
  });
  editor.addEventListener("input", (e) => { if (e.target.closest("h3")) refresh(); });

  function currentChapter() {
    return document.getElementById(activeId)?.classList.contains("chapter") ? document.getElementById(activeId) : chapters().at(-1);
  }

  function makeChapter() {
    const tpl = chapters()[0];
    const b = document.createElement("div");
    b.className = "block chapter";
    b.id = "b-" + uid++;
    b.innerHTML = `<div class="row"><span class="tag">H2</span><h3 contenteditable="true"><span class="n" contenteditable="false">00</span>Nouveau chapitre</h3>${tpl.querySelector(".ctrls").outerHTML}</div>
      <div class="text" contenteditable="true">Écrivez le contenu de ce chapitre…</div>`;
    return b;
  }

  function focusAndSelect(el) {
    el.focus();
    const r = document.createRange();
    const n = el.querySelector(".n");
    if (n && n.nextSibling) { r.setStartAfter(n); r.setEnd(el, el.childNodes.length); }
    else r.selectNodeContents(el);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  function mediaBlock(kind) {
    const d = document.createElement("div");
    d.className = "card media-block";
    const isVideo = kind === "video";
    d.innerHTML = isVideo
      ? `<div class="thumb video-ph"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/></svg></div>
         <div><p class="kind">Vidéo YouTube</p><h4>Nouvelle vidéo</h4><p class="meta">URL YouTube · chapitre ou horodatage</p><div class="acts"><button type="button" data-remove>Supprimer</button></div></div>`
      : `<div class="thumb" style="display:grid;place-items:center;color:var(--muted)"><svg class="icon icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg></div>
         <div><p class="kind">Image · alignement dans l’article</p><h4>Nouvelle image</h4><p class="meta">Choix de fichier non actif dans la démo</p><div class="acts"><button type="button" data-remove>Supprimer</button></div></div>`;
    return d;
  }

  // Barre d’outils
  document.querySelectorAll("[data-cmd]").forEach((btn) =>
    btn.addEventListener("mousedown", (e) => {
      e.preventDefault();
      const el = document.activeElement;
      if (!el || !el.isContentEditable) { toast("Placez d’abord le curseur dans un texte."); return; }
      if (btn.dataset.cmd === "ref") document.execCommand("insertText", false, " [1]");
      else document.execCommand(btn.dataset.cmd);
    })
  );

  document.querySelectorAll("[data-add]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const kind = btn.dataset.add;
      if (kind === "chapter") {
        const b = makeChapter();
        editor.insertBefore(b, addBlockBtn);
        activeId = b.id;
        refresh();
        b.scrollIntoView({ block: "center", behavior: "smooth" });
        focusAndSelect(b.querySelector("h3"));
      } else {
        const ch = currentChapter();
        const m = kind === "onnx" ? window.wikiModelBlock() : mediaBlock(kind);
        ch.appendChild(m);
        refresh();
        m.scrollIntoView({ block: "center", behavior: "smooth" });
        toast(kind === "video" ? "Bloc vidéo ajouté au chapitre." : kind === "onnx" ? "Bloc « réseau de neurones » ajouté au chapitre." : "Bloc image ajouté au chapitre.");
      }
    })
  );

  addBlockBtn.addEventListener("click", () => {
    const ch = currentChapter();
    const t = document.createElement("div");
    t.className = "text";
    t.contentEditable = "true";
    t.style.marginTop = "12px";
    t.textContent = "Nouveau paragraphe…";
    ch.appendChild(t);
    focusAndSelect(t);
  });

  // Monter / descendre / menu d’un chapitre
  let menu = null;
  const closeMenu = () => { menu?.remove(); menu = null; };
  editor.addEventListener("click", (e) => {
    const rm = e.target.closest("[data-remove]");
    if (rm) { rm.closest(".media-block").remove(); refresh(); toast("Bloc supprimé."); return; }
    const btn = e.target.closest("[data-move]");
    if (!btn) return;
    const b = btn.closest(".block");
    const list = chapters();
    const i = list.indexOf(b);
    if (btn.dataset.move === "up" && i > 0) list[i - 1].before(b);
    else if (btn.dataset.move === "down" && i < list.length - 1) list[i + 1].after(b);
    else if (btn.dataset.move === "delete") {
      e.stopPropagation();
      closeMenu();
      menu = document.createElement("div");
      menu.className = "card";
      menu.style.cssText = "position:absolute;right:0;top:44px;z-index:5;padding:6px;box-shadow:var(--shadow-pop);display:flex;flex-direction:column;min-width:190px";
      menu.innerHTML = '<button type="button" class="btn" style="height:36px;justify-content:flex-start;font-weight:500;color:var(--ink)" data-act="dup">Dupliquer le chapitre</button><button type="button" class="btn" style="height:36px;justify-content:flex-start;font-weight:500;color:var(--bad-ink)" data-act="del">Supprimer le chapitre</button>';
      b.appendChild(menu);
      menu.addEventListener("click", (ev) => {
        const act = ev.target.closest("[data-act]")?.dataset.act;
        if (act === "dup") { const c = b.cloneNode(true); c.id = "b-" + uid++; c.querySelector(".card[style*='absolute']")?.remove(); b.after(c); toast("Chapitre dupliqué."); }
        if (act === "del") { if (chapters().length > 1) { b.remove(); toast("Chapitre supprimé."); } else toast("Il faut au moins un chapitre."); }
        closeMenu(); refresh();
      });
      return;
    }
    refresh();
    btn.focus();
  });
  document.addEventListener("click", (e) => { if (menu && !menu.contains(e.target)) closeMenu(); });

  plan.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-id]");
    if (!a) return;
    setActive(a.dataset.id);
  });

  // Références
  document.getElementById("add-ref").addEventListener("click", () => {
    const refs = document.getElementById("refs");
    const li = document.createElement("li");
    li.contentEditable = "true";
    li.textContent = `[${refs.children.length + 1}] Nouvelle référence`;
    refs.appendChild(li);
    focusAndSelect(li);
  });

  document.addEventListener("wiki:blocks", refresh);
  refresh();
})();
