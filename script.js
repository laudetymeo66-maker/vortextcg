const main = document.querySelector("main"),
  modal = document.querySelector("dialog"),
  sound = document.querySelector("#sound");
const state = JSON.parse(localStorage.getItem("vortex1") || "null") || {
  owned: [],
  wish: [],
  fav: [],
  sound: true,
};
// Ancien catalogue : deux séries de 300 puis 20 cartes par sport.
function originalId(id) {
  if (id < 900) return id % 300;
  return Math.floor((id - 900) / 20) * 50 + id % 20;
}
for (const key of ["owned", "fav", "wish"]) {
  state[key] = [...new Set(state[key].map(originalId))];
}
localStorage.setItem("vortex1", JSON.stringify(state));
const photos = {},
  pair = [0, 1];
let page = 0,
  series = 0,
  sport = 0,
  filters = {},
  opened = [],
  step,
  current,
  timer,
  context,
  frame;
const has = (k, i) => state[k].includes(i);
function save() {
  localStorage.setItem("vortex1", JSON.stringify(state));
  if (page === 0 && modal.open) {
    main.querySelector(".guide")?.remove();
    main.insertAdjacentHTML("beforeend", collectionGuide());
    main.querySelector(".meter").innerHTML =
      progress(bySport[sport].map(c => c.i)) + " cartes";
  }
}
function toast(s) {
  const el = document.querySelector("[role=status]");
  el.textContent = s;
  clearTimeout(timer);
  timer = setTimeout(() => (el.textContent = ""), 2100);
}
function tone(n) {
  if (!state.sound || !window.AudioContext) return;
  context ??= new AudioContext();
  const osc = context.createOscillator(),
    gain = context.createGain(),
    t = context.currentTime;
  osc.frequency.value = 330 * 2 ** (n / 12);
  osc.frequency.exponentialRampToValueAtTime(
    osc.frequency.value * 1.5,
    t + 0.15,
  );
  gain.gain.setValueAtTime(0.055, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  osc.connect(gain).connect(context.destination);
  osc.start();
  osc.stop(t + 0.41);
}
function render() {
  cancelAnimationFrame(frame);
  main.classList.toggle("landing", !page);
  document.documentElement.style.setProperty("--accent", accents[sport]);
  document.querySelector("nav").innerHTML = tabs
    .map((s, i) => btn("nav", i, s, page === i ? "active" : ""))
    .join("");
  sound.innerHTML = state.sound ? "Son ◖))" : "Son ×";
  main.innerHTML = [home, library, face, library, collections, profile][page]();
  if (page === 1 || page === 3) results();
  if (!page) {
    main.insertAdjacentHTML("beforeend", collectionGuide());
    particles();
  }
}
function show(html, cls = "") {
  modal.className = cls;
  modal.innerHTML = btn("close", 0, "×", "close") + html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function detail(i) {
  current = i;
  const c = cards[i];
  show(`<div class="detail">${card(c, true)}<section><label>${c.id} • ${editions[c.ed]}</label><h2>${c.name}</h2>${career(c)}
 <div class="filters">${btn("add", i, has("owned", i) ? "Retirer du classeur" : "+ Classeur", "primary")}${btn("fav", i, has("fav", i) ? "★ Favori" : "☆ Favori")}${btn("wish", i, has("wish", i) ? "♥ Souhait" : "♡ Souhait")}</div>
 ${photos[i] ? "<p>Photo personnelle affichée. Le crédit ci-dessus concerne la photo originale.</p>" : ""}<label class="upload">Importer une photo autorisée<input type="file" accept="image/png,image/jpeg,image/webp" data-photo="${i}"></label>
 ${photos[i] ? btn("reset", i, "Restaurer la photo") : ""}
 ${btn("album", c.sport, "Album · " + sports[c.sport])}</section></div>`);
}
function slide() {
  const list = shown,
    c = list[step];
  tone(step * 2);
  if (!c)
    return show(
      `<div class="summary"><h2>Récapitulatif • ${sports[sport]}</h2>
      <p>✓ Les cinq cartes sont dans ton classeur.</p>
      ${grid(list)}${btn("close", 0, "Terminer", "primary")}</div>`,
      "full",
    );
  show(
    `<div class="slide"><label>CARTE ${step + 1} / 5 · ${editions[c.ed]}</label>${card(c, true)}<div class="row"><span>✓ Au classeur</span>${btn("next", 0, step === 4 ? "Récapitulatif" : "Suivante →")}</div><div class="row">${step ? btn("back", 0, "← Retour") : ""}${btn("skip", 0, "Voir les cinq cartes")}</div></div>`,
    "full",
  );
}
function navigate(i, status) {
  page = i;
  filters = { status: status || (i === 1 ? "Possédées" : "") };
  render();
  scrollTo(0, 0);
}
document.addEventListener("keydown", (e) => {
  if (e.target.matches("[role=button]") && ["Enter", " "].includes(e.key)) {
    e.preventDefault();
    e.target.click();
  }
});
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-do]");
  if (!el) return;
  const a = el.dataset.do,
    i = Number(el.dataset.id);
  if (a === "nav") return navigate(i);
  if (a === "album") return show(athleteAlbum(i));
  if (a === "missing") {
    page = 3;
    filters = { sport: sports[i], status: "Manquantes" };
    render();
    return scrollTo(0, 0);
  }
  if (a === "list") return navigate(1, ["Possédées", "Favoris", "Souhaits"][i]);
  if (a === "sound") {
    state.sound = !state.sound;
    save();
    tone(0);
    sound.textContent = state.sound ? "Son ◖))" : "Son ×";
    return;
  }
  if (["menu", "mode", "rates"].includes(a)) return boosterAction(a, i);
  if (a === "sport") {
    if (modal.open) modal.close();
    sport = i;
    series = 0;
  }
  if (a === "series") series = (series + i + 10) % 10;
  if (a === "close") {
    modal.close();
    return;
  }
  if (a === "credits") {
    show(
      "<h2>Sources et licences</h2><p>Photographies de Wikimedia Commons, recadrées pour les cartes. Notices adaptées des introductions de Wikipédia en français. Chaque article donne accès à son historique et à la liste de ses auteurs.</p>" +
        originals
          .map(
            (c) =>
              "<h3>" +
              c.id +
              " · " +
              esc(c.name) +
              "</h3>" +
              career(c).split("</p>").pop(),
          )
          .join(""),
    );
    return;
  }
  if (a === "detail") return detail(i);
  if (a === "play") {
    shown = surprise ? discover(sport) : ascendingRarity(selection());
    for (const c of shown) if (!has("owned", c.i)) state.owned.push(c.i);
    save();
    step = 0;
    tone(-5);
    show(pack(), "full zoom");
    setTimeout(
      () => {
        if (modal.open && modal.classList.contains("zoom")) slide();
      },
      reduced ? 0 : 1050,
    );
    return;
  }
  if (a === "back") {
    step--;
    return slide();
  }
  if (a === "next") {
    step++;
    return slide();
  }
  if (a === "skip") {
    step = 5;
    return slide();
  }
  if (a === "reset") return changePhoto(i, null);
  if (["add", "fav", "wish"].includes(a)) {
    opened = Array.from(document.querySelectorAll("details")).flatMap((d, j) =>
      d.open ? [j] : [],
    );
    const k = a === "add" ? "owned" : a,
      remove = has(k, i);
    if (remove && a === "add" && modal.open && modal.className === "full")
      return;
    if (remove && a === "add" && !modal.open) return detail(i);
    if (remove) state[k] = state[k].filter((x) => x !== i);
    else state[k].push(i);
    save();
    tone(4);
    if (modal.open) {
      if (modal.className === "full") {
        if (step === 5 && a === "add") return slide();
        el.textContent = remove ? "♡" : a === "add" ? "✓ Ajoutée" : "♥";
        return;
      }
      return detail(i);
    }
    toast(cards[i].name + (remove ? " • Retiré" : " • Ajouté"));
    if (page === 1 || page === 3) {
      results();
      if (page === 1) {
        const p = main.querySelector("progress");
        p.value = state.owned.length;
        p.previousElementSibling.textContent = p.value + " / " + cards.length;
      }
      return;
    }
  }
  render();
});
modal.onclose = () => {
  modal.innerHTML = "";
  render();
};
document.oninput = (e) => {
  if (e.target.id === "query") {
    filters.q = e.target.value;
    results();
  }
};
document.onchange = async (e) => {
  const el = e.target,
    d = el.dataset;
  if (d.key) {
    filters[d.key] = el.value;
    results();
  }
  if (d.pair) {
    pair[d.pair] = Number(el.value);
    render();
  }
  if (d.photo && el.files.length) {
    try {
      const img = await createImageBitmap(el.files[0]),
        cv = document.createElement("canvas"),
        s = Math.min(1, 900 / Math.max(img.width, img.height));
      cv.width = img.width * s;
      cv.height = img.height * s;
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      img.close();
      changePhoto(+d.photo, cv.toDataURL("image/jpeg", 0.88));
    } catch {
      alert("Photo illisible.");
    }
  }
};
const db = indexedDB.open("vortexPhotos", 1);
db.onupgradeneeded = () => db.result.createObjectStore("photos");
db.onsuccess = () => {
  const cursor = db.result
    .transaction("photos", "readwrite")
    .objectStore("photos")
    .openCursor();
  cursor.onsuccess = () => {
    const c = cursor.result;
    if (c) {
      const id = originalId(c.key);
      if (photos[id] === undefined) {
        photos[id] = c.value;
        if (id !== c.key) c.source.put(c.value, id);
      }
      if (id !== c.key) c.delete();
      c.continue();
    } else render();
  };
};
function changePhoto(i, value) {
  const tx = db.result.transaction("photos", "readwrite"),
    store = tx.objectStore("photos");
  if (value) store.put(value, i);
  else store.delete(i);
  tx.oncomplete = () => {
    photos[i] = value;
    if (modal.open && current === i) detail(i);
  };
  tx.onabort = () =>
    alert("Enregistrement impossible. Vérifie l’espace disponible.");
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.onpointermove = (e) => {
  const c = e.target.closest(".card,.pack");
  if (!c || reduced || e.pointerType === "touch") return;
  const r = c.getBoundingClientRect(),
    x = (e.clientX - r.left) / r.width,
    y = (e.clientY - r.top) / r.height;
  c.style.setProperty("--x", x * 100 + "%");
  c.style.setProperty("--y", y * 100 + "%");
  c.style.transform =
    "perspective(850px) rotateY(" +
    (x - 0.5) * 26 +
    "deg) rotateX(" +
    (0.5 - y) * 24 +
    "deg) scale(1.035)";
  c.onpointerleave = () => (c.style.transform = "");
};
function particles() {
  const cv = main.querySelector("canvas"),
    ctx = cv.getContext("2d");
  cv.width = 1200;
  cv.height = 400;
  const draw = (t) => {
    if (modal.open) {
      frame = requestAnimationFrame(draw);
      return;
    }
    ctx.clearRect(0, 0, 1200, 400);
    ctx.fillStyle = accents[sport];
    for (let i = 1; i < 110; i++) {
      ctx.globalAlpha = 0.45 + 0.4 * Math.sin(i + t * 0.002);
      ctx.fillRect(
        400 + ((i * 137) % 800),
        (i * 71 + 400 - ((t * 0.011) % 400)) % 400,
        i % 4,
        2,
      );
    }
    if (!reduced) frame = requestAnimationFrame(draw);
  };
  draw(0);
}
render();
