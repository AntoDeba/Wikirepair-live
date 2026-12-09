/* WikiRepair — comportements communs (menu mobile, recherche, toasts, sommaire). */
(() => {
  "use strict";

  /* ---------- Toasts ---------- */
  const zone = document.querySelector(".toast-zone");
  const CHECK = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  function toast(message, ms = 3200) {
    if (!zone) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = CHECK + "<span></span>";
    el.querySelector("span").textContent = message;
    zone.appendChild(el);
    setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 220); }, ms);
  }
  window.wikiToast = toast;

  // Liens et boutons de démonstration : message au lieu d'une page absente.
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-demo]");
    if (!el) return;
    e.preventDefault();
    toast(el.getAttribute("data-demo") || "Cette page n’est pas incluse dans la démo.");
  });

  /* ---------- Menu mobile ---------- */
  const openBtn = document.querySelector("[data-drawer-open]");
  const sidebar = document.querySelector(".sidebar");
  function setDrawer(open) {
    document.body.classList.toggle("drawer-open", open);
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    if (open && sidebar) sidebar.querySelector("a, button")?.focus();
  }
  openBtn?.addEventListener("click", () => setDrawer(true));
  document.querySelectorAll("[data-drawer-close]").forEach((b) => b.addEventListener("click", () => setDrawer(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });

  /* ---------- Recherche (index local) ---------- */
  const INDEX = [
    { t: "Fairphone 5 — Remplacement de la batterie", s: "Téléphones / Guide de remplacement", u: "guide.html", k: "fairphone fp5 batterie battery remplacer changer guide telephone" },
    { t: "Fairphone 5 : préparer le téléphone", s: "Guide · 01", u: "guide.html#preparer", k: "fairphone eteindre arreter cables preparer" },
    { t: "Fairphone 5 : retirer la coque arrière", s: "Guide · 02", u: "guide.html#coque", k: "fairphone coque arriere encoche clips ouvrir" },
    { t: "Fairphone 5 : changer la batterie", s: "Guide · 03", u: "guide.html#batterie", k: "fairphone batterie languette retirer poser nouvelle calibrer recycler" },
    { t: "La batterie du Fairphone 5 se décharge vite", s: "Guide · En bref", u: "guide.html#en-bref", k: "fairphone batterie autonomie decharge vite usee" },
    { t: "Guidage AR — repérer la batterie", s: "Réalité augmentée · caméra", u: "guidage-ar/index.html", k: "ar realite augmentee camera reperer batterie fairphone detection" },
    { t: "Créer une page produit", s: "Contribuer", u: "creer.html", k: "creer page produit guide editeur contribuer" },
    { t: "Modifier une section", s: "Contribuer", u: "modifier.html", k: "modifier section editer contribuer" },
    { t: "Mon compte & mes commits", s: "Compte", u: "compte.html", k: "compte commits fiabilite score camille" },
  ];
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  INDEX.forEach((r) => (r.h = norm(r.t + " " + r.s + " " + r.k)));

  function setupSearch(form) {
    const input = form.querySelector("input");
    const box = form.querySelector(".search-results");
    if (!input || !box) return;
    let active = -1;
    const render = () => {
      const q = norm(input.value.trim());
      active = -1;
      if (!q) { box.classList.remove("open"); box.innerHTML = ""; return; }
      const words = q.split(/\s+/);
      const hits = INDEX.filter((r) => words.every((w) => r.h.includes(w))).slice(0, 6);
      box.innerHTML = hits.length
        ? hits.map((r) => `<a role="option" href="${r.u}">${r.t}<small>${r.s}</small></a>`).join("")
        : '<div class="empty">Aucun résultat dans la démo. Essayez « Fairphone » ou « batterie ».</div>';
      box.classList.add("open");
    };
    input.addEventListener("input", render);
    input.addEventListener("focus", render);
    input.addEventListener("keydown", (e) => {
      const links = [...box.querySelectorAll("a")];
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!links.length) return;
        active = (active + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
        links.forEach((l, i) => l.classList.toggle("active", i === active));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const target = links[Math.max(active, 0)];
        if (target) location.href = target.getAttribute("href");
      } else if (e.key === "Escape") {
        box.classList.remove("open");
      }
    });
    document.addEventListener("click", (e) => { if (!form.contains(e.target)) box.classList.remove("open"); });
    form.querySelector("button[type=submit], button.go")?.addEventListener("click", () => {
      const first = box.querySelector("a");
      if (first) location.href = first.getAttribute("href");
      else { input.focus(); render(); }
    });
  }
  document.querySelectorAll("[data-search]").forEach(setupSearch);

  // Liens d'exemple qui remplissent la recherche principale
  document.querySelectorAll("[data-fill]").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const input = document.querySelector(".big-search input");
      if (!input) return;
      input.value = a.getAttribute("data-fill");
      input.dispatchEvent(new Event("input"));
      input.focus();
    })
  );

  /* ---------- Bloc « réseau de neurones (.onnx) » — démonstration, rien n’est envoyé ---------- */
  const BRAIN = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 13h4"/><path d="M12 18h6a2 2 0 0 1 2 2v1"/><path d="M12 8h8"/><path d="M12 9a4.17 4.17 0 0 1-3 4"/><path d="M16 8V5a2 2 0 0 1 2-2"/><path d="M6 18a4 4 0 0 1-2-7.465"/><path d="M6.004 5.125a4 4 0 0 0-2.526 5.77"/><path d="M6.294 6.294A3 3 0 1 1 12 5v13a4 4 0 1 1-7.967-.518"/><circle cx="16" cy="13" r=".5" fill="currentColor"/><circle cx="18" cy="3" r=".5" fill="currentColor"/><circle cx="20" cy="21" r=".5" fill="currentColor"/><circle cx="20" cy="8" r=".5" fill="currentColor"/></svg>';
  window.wikiModelBlock = function () {
    const d = document.createElement("div");
    d.className = "card media-block model-block";
    d.innerHTML = `<div class="thumb model-thumb">${BRAIN}<span>.onnx</span></div>
      <div>
        <p class="kind">Réseau de neurones · ONNX</p>
        <h4>Nouveau modèle de détection</h4>
        <p class="meta">Aucun fichier choisi<br>Exécuté sur le téléphone du lecteur, pour le guidage AR</p>
        <div class="acts"><button type="button" data-onnx-pick>Choisir un fichier .onnx</button><button type="button" data-block-remove>Supprimer</button></div>
      </div>`;
    return d;
  };
  const mo = (n) => (n / 1e6).toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " Mo";
  document.addEventListener("click", (e) => {
    const pick = e.target.closest("[data-onnx-pick]");
    if (pick) {
      const block = pick.closest(".model-block");
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = ".onnx";
      inp.addEventListener("change", () => {
        const f = inp.files && inp.files[0];
        if (!f || !block) return;
        if (!/\.onnx$/i.test(f.name)) { toast("Choisissez un fichier au format .onnx."); return; }
        block.querySelector("h4").textContent = f.name;
        block.querySelector(".meta").innerHTML = `${mo(f.size)} · lu sur cet appareil, non envoyé<br>Exécuté sur le téléphone du lecteur, pour le guidage AR`;
        toast(`« ${f.name} » ajouté au bloc. Dans la démo, rien n’est envoyé.`);
      });
      inp.click();
      return;
    }
    const rm = e.target.closest("[data-block-remove]");
    if (rm) {
      rm.closest(".media-block")?.remove();
      toast("Bloc supprimé.");
      document.dispatchEvent(new CustomEvent("wiki:blocks"));
    }
  });

  /* ---------- Vidéo YouTube : le lecteur (youtube-nocookie) ne se charge qu’au clic ---------- */
  document.addEventListener("click", (e) => {
    const frame = e.target.closest(".yt-frame[data-yt]:not(.playing)");
    if (!frame) return;
    const id = frame.getAttribute("data-yt");
    const title = frame.querySelector(".yt-title")?.textContent || "Vidéo YouTube";
    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1`;
    iframe.title = title;
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    frame.classList.add("playing");
    frame.replaceChildren(iframe);
  });

  /* ---------- Sommaire : section en cours ---------- */
  const tocLinks = [...document.querySelectorAll("[data-toc] a[href^='#']")];
  if (tocLinks.length && "IntersectionObserver" in window && !document.body.hasAttribute("data-toc-fixed")) {
    const map = new Map(tocLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const visible = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? visible.add(en.target.id) : visible.delete(en.target.id)));
      const first = [...map.keys()].find((id) => visible.has(id));
      if (first) tocLinks.forEach((a) => a.classList.toggle("active", a === map.get(first)));
    }, { rootMargin: "-90px 0px -55% 0px" });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }
})();
