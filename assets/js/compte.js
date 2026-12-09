/* WikiRepair — tableau de bord du compte (données d’exemple). */
(() => {
  "use strict";
  // [date, hash, titre, passage, auteur, fiabilité auteur, statut, impact, score après]
  const RAW = [["2025-12-19","e9cb0e","Corriger le titre d’une section","Fairphone 4 · 02 Écran","Inès",560,"wait",0,262],["2025-12-21","53f169","Ajouter une référence de pièce","Fairphone 4 · 03 Batterie","Lucie",410,"ok",6,268],["2025-12-22","7ccf25","Préciser un couple de serrage","Fairphone 4 · 04 Module caméra","Malik",640,"ok",4,272],["2025-12-25","c84d8d","Corriger une légende","Fairphone 4 · 01 Coque arrière","Sami",780,"ok",7,279],["2025-12-27","c74254","Ajouter un avertissement ESD","Composants PC · Précautions","Lucie",410,"ok",4,283],["2026-01-01","70f589","Reformuler une étape de nettoyage","Tablettes · Connecteur USB-C","Malik",640,"ok",4,287],["2026-01-02","4dba41","Ajouter la photo de la batterie en place","Fairphone 5 · 04 Images et médias","Nora",920,"wait",0,287],["2026-01-03","cccc3f","Clarifier le retrait de la coque","Fairphone 5 · 02 Retirer la coque arrière","Sami",780,"ok",6,293],["2026-01-08","1626e5","Ajouter le lien vers le guide iFixit","Fairphone 5 · Sources et références","Sami",780,"ok",6,299],["2026-01-10","a13043","Reformuler la consigne de sécurité","Fairphone 5 · 01 Préparer le téléphone","Nora",920,"ok",8,307],["2026-01-13","026c48","Corriger une coquille dans l’introduction","Fairphone 5 · En bref","Lucie",410,"ok",8,315],["2026-01-16","bf33fe","Préciser l’emplacement de l’encoche","Fairphone 5 · 02 Retirer la coque arrière","Lucie",410,"ok",10,325],["2026-01-27","f9243a","Ajouter le tableau des repères","Fairphone 5 · 02 Retirer la coque arrière","Sami",780,"ok",9,334],["2026-02-04","f506b4","Ajouter la combinaison de boutons d’arrêt","Fairphone 5 · 01 Préparer le téléphone","Lucie",410,"ok",9,343],["2026-02-05","0928b5","Ajouter une étape de calibration","Fairphone 5 · 03 Changer la batterie","Inès",560,"ok",11,354],["2026-02-09","7a767c","Mentionner le recyclage de l’ancienne batterie","Fairphone 5 · 03 Changer la batterie","Lucie",410,"wait",0,354],["2026-02-22","6fb008","Relier le guidage AR au chapitre 04","Fairphone 5 · 04 Images et médias","Malik",640,"ko",-4,350],["2026-02-25","86bebb","Compléter la fiche de l’appareil","Fairphone 5 · Fiche appareil","Sami",780,"ok",7,357],["2026-03-21","737f6a","Ajouter la licence de la photo","Fairphone 5 · Sources et références","Nora",920,"ok",6,363],["2026-03-27","f0fb23","Simplifier la phrase sur les clips","Fairphone 5 · 02 Retirer la coque arrière","Malik",640,"ok",11,374],["2026-03-28","6f5da2","Ajouter une source sur les cycles de charge","Fairphone 5 · En bref","Sami",780,"ok",5,379],["2026-03-29","ec2554","Uniformiser les noms des boutons","Fairphone 5 · 01 Préparer le téléphone","Sami",780,"ok",9,388],["2026-03-31","4e4fb4","Corriger le titre d’une section","Fairphone 4 · 02 Écran","Nora",920,"ok",9,397],["2026-04-30","40034d","Ajouter une référence de pièce","Fairphone 4 · 03 Batterie","Inès",560,"ok",4,401],["2026-05-01","608697","Préciser un couple de serrage","Fairphone 4 · 04 Module caméra","Malik",640,"ok",10,411],["2026-05-03","a8d41b","Corriger une légende","Fairphone 4 · 01 Coque arrière","Inès",560,"ok",11,422],["2026-05-06","d440e5","Ajouter un avertissement ESD","Composants PC · Précautions","Sami",780,"ok",9,431],["2026-05-08","0454f3","Reformuler une étape de nettoyage","Tablettes · Connecteur USB-C","Inès",560,"ok",9,440],["2026-05-19","1af317","Ajouter la photo de la batterie en place","Fairphone 5 · 04 Images et médias","Inès",560,"ok",10,450],["2026-05-20","813e02","Clarifier le retrait de la coque","Fairphone 5 · 02 Retirer la coque arrière","Malik",640,"ok",5,455],["2026-05-24","a68ef7","Ajouter le lien vers le guide iFixit","Fairphone 5 · Sources et références","Sami",780,"ok",8,463],["2026-06-15","86e4d3","Uniformiser les noms des boutons","Fairphone 5 · 01 Préparer le téléphone","Inès",560,"ok",8,471],["2026-06-30","ea27d2","Ajouter la photo de la batterie en place","Fairphone 5 · 04 Images et médias","Sami",780,"ok",10,481],["2026-07-09","934b48","Clarifier le retrait de la coque","Fairphone 5 · 02 Retirer la coque arrière","Malik",640,"ok",10,491],["2026-07-17","e73cf5","Ajouter le lien vers le guide iFixit","Fairphone 5 · Sources et références","Malik",640,"ko",-4,487],["2026-08-05","5dcad6","Reformuler la consigne de sécurité","Fairphone 5 · 01 Préparer le téléphone","Malik",640,"ok",10,497],["2026-08-12","a2b0ae","Corriger une coquille dans l’introduction","Fairphone 5 · En bref","Lucie",410,"ok",8,505],["2026-08-18","0ca923","Préciser l’emplacement de l’encoche","Fairphone 5 · 02 Retirer la coque arrière","Sami",780,"ok",10,515],["2026-09-09","328815","Ajouter le tableau des repères","Fairphone 5 · 02 Retirer la coque arrière","Malik",640,"ok",20,535],["2026-09-10","4d8c4f","Ajouter la combinaison de boutons d’arrêt","Fairphone 5 · 01 Préparer le téléphone","Lucie",410,"ok",15,550],["2026-09-14","2815d2","Ajouter une étape de calibration","Fairphone 5 · 03 Changer la batterie","Lucie",410,"ok",12,562],["2026-09-15","028272","Mentionner le recyclage de l’ancienne batterie","Fairphone 5 · 03 Changer la batterie","Lucie",410,"ok",20,582],["2026-09-17","3e0ad8","Relier le guidage AR au chapitre 04","Fairphone 5 · 04 Images et médias","Lucie",410,"ok",12,594],["2026-09-20","417358","Compléter la fiche de l’appareil","Fairphone 5 · Fiche appareil","Inès",560,"ok",13,607],["2026-09-25","569969","Ajouter la licence de la photo","Fairphone 5 · Sources et références","Nora",920,"wait",0,607],["2026-09-26","58b081","Simplifier la phrase sur les clips","Fairphone 5 · 02 Retirer la coque arrière","Sami",780,"ok",9,616],["2026-09-28","06f7e3","Ajouter une source sur les cycles de charge","Fairphone 5 · En bref","Nora",920,"ok",13,629],["2026-10-11","fc967a","Uniformiser les noms des boutons","Fairphone 5 · 01 Préparer le téléphone","Sami",780,"ok",14,643],["2026-10-19","4cb140","Ajouter la photo de la batterie en place","Fairphone 5 · 04 Images et médias","Malik",640,"ok",14,657],["2026-11-10","8d512c","Clarifier le retrait de la coque","Fairphone 5 · 02 Retirer la coque arrière","Nora",920,"ok",11,668],["2026-11-12","9791e5","Ajouter le lien vers le guide iFixit","Fairphone 5 · Sources et références","Inès",560,"ok",15,683],["2026-11-14","8e08ba","Reformuler la consigne de sécurité","Fairphone 5 · 01 Préparer le téléphone","Malik",640,"ok",8,691],["2026-11-20","e1c7f0","Modifier une consigne sur la coque","Fairphone 5 · 02 Retirer la coque arrière","Lucie",410,"ko",-4,687],["2026-11-22","a4d9b3","Ajouter une référence sur la capacité","Fairphone 5 · En bref","Malik",640,"ok",14,701],["2026-11-24","c8f2a1","Préciser le sens de pose de la batterie","Fairphone 5 · 03 Changer la batterie","Nora",920,"ok",18,719],["2026-11-25","b6a2d8","Ajouter une légende à une image","Fairphone 5 · 04 Images et médias","Nora",920,"wait",0,719]];
  const COMMITS = RAW.map(([d, h, t, w, a, r, s, v, sc]) => ({ d: new Date(d + "T12:00:00"), h, t, w, a, r, s, v, sc }));
  const TODAY = new Date("2026-12-02T12:00:00");
  const START_SCORE = COMMITS[0].sc - COMMITS[0].v;

  const fmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });
  const fmtShort = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
  const fmtMonth = new Intl.DateTimeFormat("fr-FR", { month: "short" });
  const STATUS = { ok: "Validé", wait: "En attente", ko: "Refusé" };
  const STATUS_LOW = { ok: "validé", wait: "en attente", ko: "refusé" };
  const signed = (v) => (v > 0 ? "+" + v : v < 0 ? "−" + Math.abs(v) : "0");
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

  /* ---------------- Graphique ---------------- */
  const RANGES = {
    "1M": { from: "2026-11-02", label: "Dernier mois" },
    "3M": { from: "2026-09-02", label: "3 derniers mois" },
    "6M": { from: "2026-06-02", label: "6 derniers mois" },
    YTD: { from: "2026-01-01", label: "Depuis le 1er janvier" },
    "1A": { from: "2025-12-02", label: "12 derniers mois" },
    ALL: { from: "2025-12-02", label: "Depuis la création du compte" },
  };
  let range = "3M";
  let selected = "a4d9b3";
  const chart = document.getElementById("chart");
  const tip = document.getElementById("chart-tip");

  function niceStep(span) { return span <= 120 ? 25 : span <= 260 ? 50 : span <= 600 ? 100 : 200; }

  function draw() {
    const from = new Date(RANGES[range].from + "T00:00:00");
    const pts = COMMITS.filter((c) => c.d >= from);
    document.getElementById("chart-sub").textContent = `${RANGES[range].label} · ${pts.length} commit${pts.length > 1 ? "s" : ""}`;
    document.getElementById("chart-span").textContent = `${(from.getFullYear() === TODAY.getFullYear() ? fmtShort : fmt).format(from)} — ${fmt.format(TODAY)}`;

    const W = Math.max(280, chart.clientWidth);
    const mobile = W < 520;
    const H = mobile ? 200 : 230;
    const m = { l: mobile ? 36 : 44, r: 14, t: mobile ? 14 : 44, b: 30 };
    const before = COMMITS.filter((c) => c.d < from).at(-1);
    const startScore = before ? before.sc : START_SCORE;
    const vals = pts.map((p) => p.sc).concat(startScore);
    const lo = Math.min(...vals), hi = Math.max(...vals);
    const step = niceStep(hi - lo);
    const y0 = Math.floor((lo - 5) / step) * step;
    const y1 = Math.ceil((hi + 5) / step) * step + (mobile ? 0 : step);
    const t0 = from.getTime(), t1 = TODAY.getTime();
    const X = (d) => m.l + ((d.getTime() - t0) / (t1 - t0)) * (W - m.l - m.r);
    const Y = (v) => m.t + (1 - (v - y0) / (y1 - y0)) * (H - m.t - m.b);

    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Score de fiabilité de ${startScore} à ${pts.at(-1)?.sc ?? startScore} sur la période">`;
    s += '<g class="grid axis">';
    for (let v = y0; v <= y1; v += step) {
      s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${m.l - 10}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    }
    // Graduations de dates : début, débuts de mois, fin
    const ticks = [from];
    const months = [];
    for (let d = new Date(from.getFullYear(), from.getMonth() + 1, 1); d < TODAY; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) months.push(d);
    const every = Math.ceil(months.length / (mobile ? 2 : 4)) || 1;
    months.forEach((d, i) => { if ((i + 1) % every === 0 || months.length <= 3) ticks.push(d); });
    ticks.push(TODAY);
    const minGap = mobile ? 52 : 70;
    const xEnd = X(TODAY);
    let lastX = -1e9;
    ticks.forEach((d, i) => {
      const x = X(d);
      const isFirst = i === 0, isLast = i === ticks.length - 1;
      if (!isFirst && !isLast && (x - lastX < minGap || xEnd - x < minGap)) return;
      lastX = x;
      const label = isFirst || isLast || d.getDate() !== 1 ? fmtShort.format(d) : d.getMonth() === 0 ? "1 janv. " + d.getFullYear() : "1 " + fmtMonth.format(d);
      s += `<text x="${x}" y="${H - 6}" text-anchor="${isFirst ? "start" : isLast ? "end" : "middle"}">${label}</text>`;
    });
    s += "</g>";

    if (pts.length) {
      const line = [[X(from), Y(startScore)]].concat(pts.map((p) => [X(p.d), Y(p.sc)]));
      const path = line.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
      const last = line.at(-1);
      s += `<path class="area" d="${path} L${last[0].toFixed(1)} ${Y(y0)} L${line[0][0].toFixed(1)} ${Y(y0)} Z"/>`;
      s += `<path class="line" d="${path}"/>`;
      const sel = pts.find((p) => p.h === selected) || pts.at(-1);
      selected = sel.h;
      s += `<line class="guide" x1="${X(sel.d)}" x2="${X(sel.d)}" y1="${m.t - (mobile ? 0 : 30)}" y2="${Y(y0)}"/>`;
      const r = pts.length > 40 ? 2.6 : 3.6;
      pts.forEach((p, i) => {
        const isLast = i === pts.length - 1 && p.s === "wait";
        const cls = "pt" + (isLast ? " last" : "") + (p.h === selected ? " sel" : "");
        s += `<circle class="${cls}" cx="${X(p.d)}" cy="${Y(p.sc)}" r="${p.h === selected ? r + 1.6 : r}"/>`;
        s += `<circle class="hit" data-h="${p.h}" cx="${X(p.d)}" cy="${Y(p.sc)}" r="11" tabindex="0" aria-label="${esc(fmt.format(p.d) + " — " + p.t + ", score " + p.sc)}"/>`;
      });
      s += "</svg>";
      chart.innerHTML = s;
      showTip(sel, X(sel.d), W, mobile);
    } else {
      chart.innerHTML = s + "</svg>";
      tip.hidden = true;
    }
  }

  function showTip(c, x, W, mobile) {
    tip.hidden = false;
    document.getElementById("tip-d").textContent = `${fmt.format(c.d).toUpperCase()} · ${c.h}`;
    document.getElementById("tip-t").textContent = c.t;
    document.getElementById("tip-m").textContent = mobile
      ? `${c.s === "wait" ? "En attente chez" : c.s === "ok" ? "Validé par" : "Refusé par"} ${c.a} · ${signed(c.v)} · score ${c.sc}`
      : `${c.a} · ${STATUS_LOW[c.s]} · ${signed(c.v)} · score ${c.sc}`;
    document.getElementById("tip-a").dataset.h = c.h;
    if (!mobile) {
      const wrapLeft = chart.offsetLeft;
      const left = Math.min(Math.max(wrapLeft + x - 268, wrapLeft), wrapLeft + W - 330);
      tip.style.left = left + "px";
      tip.style.top = chart.offsetTop - 14 + "px";
    } else {
      tip.style.left = tip.style.top = "";
    }
  }

  chart.addEventListener("click", (e) => {
    const h = e.target.closest(".hit")?.dataset.h;
    if (h) { selected = h; draw(); }
  });
  chart.addEventListener("keydown", (e) => {
    const h = e.target.closest(".hit")?.dataset.h;
    if (h && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); selected = h; draw(); chart.querySelector(`.hit[data-h="${h}"]`)?.focus(); }
  });
  document.querySelectorAll("[data-range]").forEach((b) =>
    b.addEventListener("click", () => {
      range = b.dataset.range;
      document.querySelectorAll("[data-range]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    })
  );
  let rt;
  addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(draw, 120); });

  /* ---------------- Liste des commits ---------------- */
  const rowsEl = document.getElementById("commit-rows");
  const moreBtn = document.getElementById("more");
  let filter = "all";
  let shown = 4;
  let highlight = "a4d9b3";
  const recent = COMMITS.slice().reverse();

  function renderRows() {
    const list = recent.filter((c) => filter === "all" || c.s === filter);
    const vis = list.slice(0, shown);
    rowsEl.innerHTML = vis.map((c) => `
      <tr id="c-${c.h}"${c.h === highlight ? ' class="hl"' : ""}>
        <td><span class="hash">${c.h} · ${fmt.format(c.d)}</span><span class="t">${esc(c.t)}</span><span class="where">${esc(c.w)}</span></td>
        <td><span class="status-tag ${c.s}">${STATUS[c.s]}</span></td>
        <td class="who">${esc(c.a)} · auteur du texte<small>${c.s === "wait" ? "Pas encore évalué" : "Fiabilité : " + c.r}</small></td>
        <td class="impact${c.v < 0 ? " neg" : c.v === 0 ? " zero" : ""}">${signed(c.v)}</td>
      </tr>`).join("");
    document.getElementById("list-count").textContent = `${vis.length} commit${vis.length > 1 ? "s" : ""} affiché${vis.length > 1 ? "s" : ""} sur ${list.length}`;
    const left = list.length - vis.length;
    moreBtn.hidden = left <= 0;
    moreBtn.textContent = `Voir plus (${left})`;
  }

  document.querySelectorAll("[data-f]").forEach((b) =>
    b.addEventListener("click", () => {
      filter = b.dataset.f;
      shown = 4;
      document.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      renderRows();
    })
  );
  moreBtn.addEventListener("click", () => { shown += 8; renderRows(); });

  document.getElementById("tip-a").addEventListener("click", (e) => {
    e.preventDefault();
    const h = e.currentTarget.dataset.h;
    const c = COMMITS.find((x) => x.h === h);
    if (!c) return;
    if (filter !== "all" && c.s !== filter) {
      filter = "all";
      document.querySelectorAll("[data-f]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.f === "all")));
    }
    const idx = recent.findIndex((x) => x.h === h);
    shown = Math.max(shown, idx + 1);
    highlight = h;
    renderRows();
    document.getElementById("c-" + h)?.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  draw();
  renderRows();
})();
