/* ==========================================================================
   WikiRepair — Guidage AR : détection de la batterie du Fairphone 5
   Modèle : YOLO (Ultralytics) exporté en ONNX, entrée 1×3×320×320,
   sortie 1×5×2100 (cx, cy, w, h, score), sans NMS intégré.
   Inférence dans le navigateur avec onnxruntime-web (WebGPU ou WASM).

   Mode léger (iPhone/iPad, ou après un redémarrage de la page) :
   Safari sur iOS recharge la page quand elle consomme trop de mémoire.
   On y utilise donc un seul cœur, sans WebGPU, avec une cadence limitée.
   ========================================================================== */

const MODEL_URL = new URL("modele/best.onnx", import.meta.url).href;
const ORT_DIR = new URL("ort/", import.meta.url).href;
const SAMPLE_URL = new URL("../assets/img/fairphone5-batterie.jpg", import.meta.url).href;

const SIZE = 320;          // taille d’entrée du modèle
const ANCHORS = 2100;      // 40×40 + 20×20 + 10×10
const CONF = 0.4;          // seuil de confiance
const IOU = 0.5;           // seuil de suppression des doublons
const HOLD_MS = 450;       // durée pendant laquelle un cadre perdu reste affiché

const params = new URLSearchParams(location.search);
const FORCE = params.get("backend"); // ?backend=wasm ou ?backend=webgpu pour forcer
const DEBUG = params.has("debug");
const SAFE = !!(window.AR_SAFE && window.AR_SAFE.safe);
const LEVEL = (window.AR_SAFE && window.AR_SAFE.crashes) || 0;   // nombre de redémarrages récents
const MIN_INTERVAL = LEVEL >= 2 ? 150 : SAFE ? 70 : 0;   // ms entre deux inférences (≈ 14 images/s en mode léger)
const RUN_KEY = "wikirepair-ar-running";

/* ---------- Éléments ---------- */
const $ = (id) => document.getElementById(id);
const view = $("view"), video = $("video"), photo = $("photo");
const box = $("box"), boxLabel = $("box-label"), boxEdge = $("box-edge");
const screens = { start: $("screen-start"), loading: $("screen-loading"), error: $("screen-error") };
const hint = $("hint"), perf = $("perf"), live = $("live"), sourceLabel = $("source-label"), switchBtn = $("switch-source");

if (LEVEL > 0) $("safe-note").hidden = false;

/* ---------- Étapes ---------- */
const STEPS = [
  {
    title: "Repérez la batterie",
    text: "La zone encadrée correspond à la batterie. Suivez les étapes du guide et leurs consignes de sécurité avant toute manipulation.",
    warn: "Appareil éteint · aucune manipulation sous tension",
    label: "batterie",
  },
  {
    title: "Soulevez la batterie",
    text: "Glissez l’ongle ou une spatule sous la languette, le long du bord inférieur de la zone encadrée. Soulevez, puis retirez la batterie.",
    warn: "Pas d’outil métallique pointu contre la batterie",
    label: "batterie",
    edge: "languette ici",
  },
  {
    title: "Posez la nouvelle batterie",
    text: "Engagez d’abord son bord supérieur dans le logement, puis appuyez sur le bas. Le cadre confirme sa position avant de replacer la coque.",
    warn: "Replacez la coque : pressez le pourtour jusqu’au clic des clips",
    label: "nouvelle batterie",
  },
];
let step = 0;

function renderStep() {
  const s = STEPS[step];
  $("step-label").textContent = `Batterie / Étape ${step + 1} sur ${STEPS.length}`;
  $("step-bar").style.width = ((step + 1) / STEPS.length) * 100 + "%";
  $("step-title").textContent = s.title;
  $("step-text").textContent = s.text;
  $("step-warn").textContent = s.warn;
  $("prev").disabled = step === 0;
  boxLabel.textContent = s.label;
  boxEdge.hidden = !s.edge;
  box.classList.toggle("has-edge", !!s.edge);
  const last = step === STEPS.length - 1;
  $("next").innerHTML = last
    ? 'Terminer <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
    : 'Étape suivante <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
}
$("prev").addEventListener("click", () => { if (step > 0) { step--; renderStep(); } });
$("next").addEventListener("click", () => {
  if (step < STEPS.length - 1) { step++; renderStep(); }
  else { stopCamera(); location.href = "../guide.html#batterie"; }
});
renderStep();

/* ---------- Écrans ---------- */
function show(name) {
  Object.entries(screens).forEach(([k, el]) => (el.hidden = k !== name));
}
function fail(title, text) {
  $("error-title").textContent = title;
  $("error-text").textContent = text;
  show("error");
  hint.hidden = true;
  box.hidden = true;
}

/* ---------- Mémorise qu’une détection tourne (pour repérer un rechargement forcé) ---------- */
function markRunning(on) {
  try { on ? localStorage.setItem(RUN_KEY, String(Date.now())) : localStorage.removeItem(RUN_KEY); } catch { /* stockage indisponible */ }
}

/* ==========================================================================
   Moteur d’inférence
   ========================================================================== */
let ort = null;
let session = null;
let backend = "";
let enginePromise = null;

async function fetchWithProgress(url, onProgress) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} pour ${url}`);
  const total = Number(res.headers.get("content-length")) || 0;
  if (!res.body || !total) { onProgress(-1); return new Uint8Array(await res.arrayBuffer()); }
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onProgress(Math.min(got / total, 0.99));
  }
  const out = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  onProgress(1);
  return out;
}

function setLoading(title, ratio, text) {
  $("loading-title").textContent = title;
  const bar = $("loading-bar");
  const barBox = bar.parentElement;
  if (ratio < 0) { barBox.classList.add("indeterminate"); bar.style.width = ""; }
  else { barBox.classList.remove("indeterminate"); bar.style.width = Math.round(ratio * 100) + "%"; }
  if (text) $("loading-text").textContent = text;
}

/* Le binaire WebGPU (28,7 Mo) est découpé en deux morceaux de moins de 25 Mo,
   pour pouvoir être envoyé sur GitHub depuis le navigateur. On les recolle ici. */
const GPU_PARTS = ["ort-wasm-simd-threaded.asyncify.wasm.part0", "ort-wasm-simd-threaded.asyncify.wasm.part1"];
const GPU_SIZES = [15000000, 13747738];

async function loadOrt(kind) {
  const mod = await import(kind === "webgpu" ? "./ort/ort.webgpu.min.mjs" : "./ort/ort.wasm.min.mjs");
  mod.env.wasm.wasmPaths = ORT_DIR;
  mod.env.logLevel = "error";
  if (SAFE || !self.crossOriginIsolated) mod.env.wasm.numThreads = 1;
  if (kind === "webgpu") {
    const totalSize = GPU_SIZES[0] + GPU_SIZES[1];
    const parts = [];
    let done = 0;
    for (let i = 0; i < GPU_PARTS.length; i++) {
      parts.push(await fetchWithProgress(ORT_DIR + GPU_PARTS[i], (p) => {
        if (p >= 0) setLoading("Chargement du moteur graphique…", (done + p * GPU_SIZES[i]) / totalSize);
      }));
      done += GPU_SIZES[i];
    }
    const bin = new Uint8Array(parts[0].length + parts[1].length);
    bin.set(parts[0], 0);
    bin.set(parts[1], parts[0].length);
    mod.env.wasm.wasmBinary = bin.buffer;
  }
  return mod;
}
// Une fois le moteur démarré, le binaire n’est plus utile : on libère la mémoire.
function dropBinary() { if (ort && ort.env.wasm.wasmBinary) ort.env.wasm.wasmBinary = undefined; }

/* Prétraitement partagé : letterbox 320×320 (gris 114), RGB, CHW, /255 */
const prep = document.createElement("canvas");
prep.width = prep.height = SIZE;
const pctx = prep.getContext("2d", { willReadFrequently: true });
const input = new Float32Array(3 * SIZE * SIZE);

function preprocess(src, sx, sy, sw, sh) {
  const r = Math.min(SIZE / sw, SIZE / sh);
  const nw = sw * r, nh = sh * r;
  const px = (SIZE - nw) / 2, py = (SIZE - nh) / 2;
  pctx.fillStyle = "rgb(114,114,114)";
  pctx.fillRect(0, 0, SIZE, SIZE);
  pctx.drawImage(src, sx, sy, sw, sh, px, py, nw, nh);
  const d = pctx.getImageData(0, 0, SIZE, SIZE).data;
  const n = SIZE * SIZE;
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    input[i] = d[j] / 255;
    input[i + n] = d[j + 1] / 255;
    input[i + 2 * n] = d[j + 2] / 255;
  }
  return { r, px, py };
}

/* Décodage + suppression des doublons. Renvoie des cadres dans le repère de la zone source. */
function decode(out, lb) {
  const cand = [];
  for (let i = 0; i < ANCHORS; i++) {
    const s = out[4 * ANCHORS + i];
    if (s < CONF) continue;
    const cx = out[i], cy = out[ANCHORS + i], w = out[2 * ANCHORS + i], h = out[3 * ANCHORS + i];
    cand.push({
      x1: (cx - w / 2 - lb.px) / lb.r, y1: (cy - h / 2 - lb.py) / lb.r,
      x2: (cx + w / 2 - lb.px) / lb.r, y2: (cy + h / 2 - lb.py) / lb.r, s,
    });
  }
  cand.sort((a, b) => b.s - a.s);
  const keep = [];
  for (const c of cand) {
    if (keep.every((k) => iou(k, c) < IOU)) keep.push(c);
    if (keep.length >= 3) break;
  }
  return keep;
}
function iou(a, b) {
  const ix = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1));
  const iy = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1));
  const inter = ix * iy;
  const u = (a.x2 - a.x1) * (a.y2 - a.y1) + (b.x2 - b.x1) * (b.y2 - b.y1) - inter;
  return u > 0 ? inter / u : 0;
}

async function infer(sess, src, sx, sy, sw, sh) {
  const lb = preprocess(src, sx, sy, sw, sh);
  const tensor = new ort.Tensor("float32", input, [1, 3, SIZE, SIZE]);
  const t0 = performance.now();
  const res = await sess.run({ [sess.inputNames[0]]: tensor });
  const ms = performance.now() - t0;
  const out = res[sess.outputNames[0]];
  const data = out.data instanceof Float32Array ? out.data : await out.getData();
  const dets = decode(data, lb);
  try { out.dispose?.(); } catch { /* tenseur déjà libéré */ }
  return { dets, ms };
}

/* Auto-test sur la photo d’exemple : vérifie le résultat et mesure la vitesse. */
let sampleImg = null;
async function getSample() {
  if (sampleImg) return sampleImg;
  const img = new Image();
  img.src = SAMPLE_URL;
  await img.decode();
  sampleImg = img;
  return img;
}
async function selfTest(sess) {
  const img = await getSample();
  const W = img.naturalWidth, H = img.naturalHeight;
  let best = 0;
  await infer(sess, img, 0, 0, W, H); // préchauffage (compilation des shaders, etc.)
  let total = 0, runs = 0;
  for (let i = 0; i < 3; i++) {
    const { dets, ms } = await infer(sess, img, 0, 0, W, H);
    total += ms; runs++;
    best = Math.max(best, dets[0]?.s || 0);
    if (ms > 300) break; // inutile d’insister : trop lent pour du temps réel
  }
  return { ok: best > 0.5, ms: total / runs, best };
}

async function createEngine(modelBytes) {
  const opts = (ep) => ({ executionProviders: [ep], graphOptimizationLevel: "all", enableCpuMemArena: !SAFE });
  // 1) WebGPU si disponible (hors mode léger), vérifié puis comparé au WASM
  const tryGpu = FORCE === "webgpu" || (!SAFE && FORCE !== "wasm");
  if (tryGpu && "gpu" in navigator) {
    try {
      const adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
      const fallback = adapter && (adapter.isFallbackAdapter || adapter.info?.isFallbackAdapter);
      if (adapter && (!fallback || FORCE === "webgpu")) {
        setLoading("Chargement du moteur graphique…", 0);
        ort = await loadOrt("webgpu");
        setLoading("Préparation du moteur graphique…", -1);
        const gpu = await ort.InferenceSession.create(modelBytes, opts("webgpu"));
        dropBinary();
        const tg = await selfTest(gpu);
        if (DEBUG) console.info("[AR] WebGPU", tg);
        if (tg.ok && (FORCE === "webgpu" || tg.ms < 25)) return { sess: gpu, name: "WebGPU" };
        setLoading("Comparaison des moteurs…", -1);
        const cpu = await ort.InferenceSession.create(modelBytes, opts("wasm"));
        const tc = await selfTest(cpu);
        if (DEBUG) console.info("[AR] WASM", tc);
        if (tg.ok && tg.ms <= tc.ms) { await cpu.release?.(); return { sess: gpu, name: "WebGPU" }; }
        await gpu.release?.();
        if (tc.ok) return { sess: cpu, name: wasmName() };
      }
    } catch (e) {
      console.warn("[AR] WebGPU indisponible, repli sur WASM :", e);
    }
  }
  // 2) WASM (SIMD ; plusieurs cœurs si la page est isolée, un seul en mode léger)
  setLoading("Chargement du moteur…", -1);
  ort = await loadOrt("wasm");
  setLoading("Préparation du moteur…", -1);
  const sess = await ort.InferenceSession.create(modelBytes, opts("wasm"));
  const t = await selfTest(sess);
  if (DEBUG) console.info("[AR] WASM", t, { safe: SAFE });
  if (!t.ok) throw new Error("Le modèle ne reconnaît pas la batterie sur la photo de test.");
  return { sess, name: wasmName() };
}
function wasmName() {
  const n = ort?.env?.wasm?.numThreads;
  const threads = SAFE || !self.crossOriginIsolated ? 1 : (n || Math.min(4, Math.ceil((navigator.hardwareConcurrency || 2) / 2)));
  return `WASM · ${threads} cœur${threads > 1 ? "s" : ""}${LEVEL >= 2 ? " · mode très léger" : SAFE ? " · mode léger" : ""}`;
}

function ensureEngine() {
  if (!enginePromise) {
    enginePromise = (async () => {
      show("loading");
      setLoading("Chargement du modèle…", 0, SAFE
        ? "Première visite : environ 25 Mo à télécharger, ensuite gardés en cache."
        : "Première visite : quelques dizaines de Mo à télécharger, ensuite gardés en cache.");
      let bytes = await fetchWithProgress(MODEL_URL, (p) => setLoading("Chargement du modèle…", p));
      const { sess, name } = await createEngine(bytes);
      bytes = null;
      session = sess;
      backend = name;
    })().catch((e) => { enginePromise = null; throw e; });
  }
  return enginePromise;
}

/* ==========================================================================
   Sources : caméra ou photo d’exemple
   ========================================================================== */
let mode = "idle";   // "camera" | "photo" | "idle"
let stream = null;
let running = false;

function visibleCrop(srcW, srcH) {
  const bw = view.clientWidth, bh = view.clientHeight;
  const scale = Math.max(bw / srcW, bh / srcH);   // équivalent de object-fit: cover
  const sw = bw / scale, sh = bh / scale;
  return { sx: (srcW - sw) / 2, sy: (srcH - sh) / 2, sw, sh, k: scale };
}

async function startCamera() {
  stopCamera();
  if (!navigator.mediaDevices?.getUserMedia) {
    fail("Caméra non disponible", window.isSecureContext
      ? "Ce navigateur ne donne pas accès à la caméra."
      : "La caméra nécessite une adresse sécurisée (https). Ouvrez la page publiée sur GitHub Pages.");
    return;
  }
  show("loading");
  setLoading("Ouverture de la caméra…", -1, "Autorisez l’accès à la caméra si le navigateur le demande.");
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: SAFE
        ? { facingMode: { ideal: "environment" }, width: { ideal: LEVEL >= 2 ? 640 : 960 }, height: { ideal: LEVEL >= 2 ? 480 : 720 }, frameRate: { ideal: 30, max: 30 } }
        : { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 960 } },
    });
  } catch (e) {
    const denied = e && (e.name === "NotAllowedError" || e.name === "SecurityError");
    fail(denied ? "Accès à la caméra refusé" : "Caméra indisponible",
      denied ? "Autorisez la caméra dans les réglages du navigateur, puis réessayez. Vous pouvez aussi tester sur une photo."
             : "Aucune caméra utilisable n’a été trouvée. Vous pouvez tester sur une photo d’exemple.");
    return;
  }
  video.srcObject = stream;
  photo.hidden = true;
  video.hidden = false;
  try { await video.play(); } catch { /* lecture déclenchée au prochain geste */ }
  try { await ensureEngine(); } catch (e) { engineFailed(e); return; }
  mode = "camera";
  show(null);
  sourceLabel.textContent = "Aperçu AR · détection en direct sur l’appareil";
  setSwitch("Utiliser la photo d’exemple");
  resetTrack();
  startLoop();
}

async function startPhoto() {
  stopCamera();
  try { await ensureEngine(); } catch (e) { engineFailed(e); return; }
  const img = await getSample();
  photo.src = img.src;
  photo.hidden = false;
  video.hidden = true;
  mode = "photo";
  show(null);
  sourceLabel.textContent = "Aperçu AR · détection sur une photo d’exemple";
  setSwitch("Utiliser la caméra");
  resetTrack();
  await detectPhoto();
  startRender();
}

function engineFailed(e) {
  console.error("[AR]", e);
  stopCamera();
  fail("Le modèle n’a pas pu démarrer", "Ce navigateur ne permet pas d’exécuter le modèle (" + (e?.message || e) + "). Essayez un navigateur récent : Chrome, Safari ou Firefox.");
}

function stopCamera() {
  running = false;
  markRunning(false);
  if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  video.srcObject = null;
}

function setSwitch(label) { switchBtn.hidden = false; switchBtn.textContent = label; }
switchBtn.addEventListener("click", () => (mode === "camera" ? startPhoto() : startCamera()));
$("start-camera").addEventListener("click", startCamera);
$("retry-camera").addEventListener("click", startCamera);
$("start-photo").addEventListener("click", startPhoto);
$("error-photo").addEventListener("click", startPhoto);

/* ==========================================================================
   Boucle de détection + suivi lissé
   ========================================================================== */
let track = null;     // cadre cible (repère de la vue, en px CSS)
let shown = null;     // cadre affiché (interpolé)
let lastSeen = 0;
let msAvg = 0;
let lastStatus = "";

function resetTrack() { track = shown = null; lastSeen = 0; msAvg = 0; box.hidden = true; }

function accept(dets, crop) {
  const now = performance.now();
  if (dets.length) {
    // le décodage renvoie des coordonnées dans la zone recadrée : on les replace dans la vue
    const best = dets[0];
    const b = { x1: best.x1 * crop.k, y1: best.y1 * crop.k, x2: best.x2 * crop.k, y2: best.y2 * crop.k, s: best.s };
    if (track && iou(track, b) > 0.05) {
      const a = 0.6;
      track = { x1: track.x1 + (b.x1 - track.x1) * a, y1: track.y1 + (b.y1 - track.y1) * a,
                x2: track.x2 + (b.x2 - track.x2) * a, y2: track.y2 + (b.y2 - track.y2) * a, s: b.s };
    } else {
      track = b;
    }
    lastSeen = now;
  }
  const found = track && (mode === "photo" || now - lastSeen < HOLD_MS);
  hint.hidden = !!found;
  const status = found ? "Batterie détectée" : "Recherche de la batterie…";
  if (status !== lastStatus) { live.textContent = status; lastStatus = status; }
}

async function detectPhoto() {
  const img = photo;
  if (!img.complete) await img.decode();
  const crop = visibleCrop(img.naturalWidth, img.naturalHeight);
  const { dets, ms } = await infer(session, img, crop.sx, crop.sy, crop.sw, crop.sh);
  msAvg = ms;
  accept(dets, crop);
  if (!dets.length) hint.textContent = "Aucune batterie trouvée sur cette photo";
  perf.textContent = `${backend} · ${Math.round(ms)} ms`;
}

function startLoop() {
  if (running) return;
  running = true;
  markRunning(true);
  hint.textContent = "Pointez la caméra vers la batterie";
  hint.hidden = false;
  startRender();
  let lastRun = 0;
  const tick = async () => {
    if (!running || mode !== "camera") return;
    if (document.hidden) { setTimeout(tick, 300); return; }
    const wait = MIN_INTERVAL - (performance.now() - lastRun);
    if (wait > 0) { setTimeout(() => requestAnimationFrame(tick), wait); return; }
    lastRun = performance.now();
    if (video.readyState >= 2 && video.videoWidth) {
      const crop = visibleCrop(video.videoWidth, video.videoHeight);
      try {
        const { dets, ms } = await infer(session, video, crop.sx, crop.sy, crop.sw, crop.sh);
        msAvg = msAvg ? msAvg * 0.85 + ms * 0.15 : ms;
        perf.textContent = `${backend} · ${Math.round(msAvg)} ms`;
        accept(dets, crop);
      } catch (e) {
        console.error("[AR] inférence", e);
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Affichage du cadre (éléments HTML, plus léger qu’un canvas plein écran) ---------- */
let rendering = false;
function startRender() {
  if (rendering) return;
  rendering = true;
  const frame = () => {
    updateBox();
    if (mode !== "idle") requestAnimationFrame(frame); else rendering = false;
  };
  requestAnimationFrame(frame);
}

let lastCss = "";
function updateBox() {
  const now = performance.now();
  const persistent = mode === "photo";
  const alive = track && (persistent || now - lastSeen < HOLD_MS);
  if (!alive) { shown = null; if (!box.hidden) box.hidden = true; lastCss = ""; return; }
  if (!shown) shown = { ...track };
  const a = persistent ? 1 : 0.35;   // interpolation douce vers la cible
  shown = {
    x1: shown.x1 + (track.x1 - shown.x1) * a, y1: shown.y1 + (track.y1 - shown.y1) * a,
    x2: shown.x2 + (track.x2 - shown.x2) * a, y2: shown.y2 + (track.y2 - shown.y2) * a,
  };
  const vw = view.clientWidth, vh = view.clientHeight;
  const x = Math.max(3, shown.x1), y = Math.max(3, shown.y1);
  const w = Math.min(vw - 3, shown.x2) - x, h = Math.min(vh - 3, shown.y2) - y;
  if (w < 8 || h < 8) { box.hidden = true; return; }
  const fade = persistent ? 1 : Math.min(1, Math.max(0, 1 - (now - lastSeen - HOLD_MS * 0.6) / (HOLD_MS * 0.4)));
  const css = `${x.toFixed(1)}|${y.toFixed(1)}|${w.toFixed(1)}|${h.toFixed(1)}|${fade.toFixed(2)}`;
  if (css !== lastCss) {
    box.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    box.style.width = w.toFixed(1) + "px";
    box.style.height = h.toFixed(1) + "px";
    box.style.opacity = fade.toFixed(2);
    box.classList.toggle("label-inside", y < 44);
    box.classList.toggle("edge-inside", y + h > vh - 44);
    lastCss = css;
  }
  if (box.hidden) box.hidden = false;
}

/* ---------- Divers ---------- */
let resizeT;
addEventListener("resize", () => {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => { if (mode === "photo" && session) detectPhoto(); }, 150);
});
addEventListener("pagehide", stopCamera);

// Raccourcis de test : ?auto (caméra directe), ?photo (photo d’exemple), ?debug
if (params.has("auto")) startCamera();
if (params.has("photo")) startPhoto();
if (DEBUG) window.__ar = { safe: SAFE, get session() { return session; }, get backend() { return backend; }, get track() { return track; }, get ms() { return msAvg; } };
