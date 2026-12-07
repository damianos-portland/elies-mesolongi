{
  // ---------- settings (demo) ----------
  const PHONE = "306900000000"; // TODO: real number
  const PRODUCTS = [
    { img: "img/bottle.jpg", tag: { el: "Αριθμημένη παρτίδα", en: "Numbered batch" },
      name: { el: "Αγουρέλαιο 250ml", en: "Early harvest 250ml" },
      desc: { el: "Η πρώτη σοδειά σε μικρό μπουκάλι. Για ωμή χρήση, σαλάτες και ψωμί.", en: "The first pressing in a small bottle. For raw use, salads and bread." },
      price: 14 },
    { img: "img/pour.jpg", tag: { el: "Για το τραπέζι", en: "For the table" },
      name: { el: "Αγουρέλαιο 500ml", en: "Early harvest 500ml" },
      desc: { el: "Το λάδι του σπιτιού μας, σε σκούρο γυάλινο μπουκάλι που το προστατεύει από το φως.", en: "Our family's everyday oil in dark glass that protects it from light." },
      price: 16 },
    { img: "img/tin.jpg", tag: { el: "Για όλη τη χρονιά", en: "For the whole year" },
      name: { el: "Κουτί 5 λίτρων", en: "5 litre tin" },
      desc: { el: "Η ετήσια προμήθεια μιας οικογένειας, όπως παλιά ο τενεκές, σε πιο πρακτικό μέγεθος.", en: "A family's yearly supply, like the old tin, in a handier size." },
      price: 70 },
    { img: "img/gift.jpg", tag: { el: "Δώρο", en: "Gift" },
      name: { el: "Δωροκουτί Μεσολογγίου", en: "Mesolongi gift box" },
      desc: { el: "Αγουρέλαιο 500ml, ελιές Καλαμών και αλάτι από τις αλυκές της περιοχής.", en: "Early harvest 500ml, Kalamon olives and sea salt from the local salt pans." },
      price: 32 },
    { img: "img/olives.jpg", tag: { el: "Σύντομα", en: "Coming soon" },
      name: { el: "Ελιές Καλαμών", en: "Kalamon olives" },
      desc: { el: "Ώριμες στην άλμη για 10 με 11 μήνες. Σε βαζάκι με την υπογραφή μας.", en: "Matured in brine for 10 to 11 months. In a jar under our name." },
      price: null },
    { img: "img/harvest.jpg", tag: { el: "Προπαραγγελία", en: "Pre-order" },
      name: { el: "Μερίδιο σοδειάς 2027", en: "Harvest share 2027" },
      desc: { el: "5 λίτρα το χρόνο σε δύο αποστολές, με την ανάλυση της παρτίδας.", en: "5 litres a year in two deliveries, with the batch analysis." },
      price: 140 },
  ];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = (n) => "€" + n.toLocaleString("el-GR");

  // ---------- products ----------
  const grid = $("#productGrid");
  grid.innerHTML = PRODUCTS.map((p, i) => `
    <article class="card reveal">
      <img src="${esc(p.img)}" alt="" loading="lazy">
      <div class="card-body">
        <span class="tag"><span lang="el">${esc(p.tag.el)}</span><span lang="en">${esc(p.tag.en)}</span></span>
        <h3><span lang="el">${esc(p.name.el)}</span><span lang="en">${esc(p.name.en)}</span></h3>
        <p><span lang="el">${esc(p.desc.el)}</span><span lang="en">${esc(p.desc.en)}</span></p>
        <div class="card-foot">
          <span class="price">${p.price ? eur(p.price) : "—"}</span>
          <a class="btn order" data-i="${i}" href="#" target="_blank" rel="noopener">
            <span lang="el">${p.price ? "Παραγγελία" : "Ενημέρωση"}</span><span lang="en">${p.price ? "Order" : "Notify me"}</span>
          </a>
        </div>
      </div>
    </article>`).join("");

  const lang = () => document.documentElement.lang;
  const waHref = (text) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
  function refreshLinks() {
    $$(".order").forEach((a) => {
      const p = PRODUCTS[+a.dataset.i];
      const msg = lang() === "el" ? `Γεια σας! Θα ήθελα: ${p.name.el}` : `Hello! I would like: ${p.name.en}`;
      a.href = waHref(msg);
    });
    $("#waLink").href = waHref(lang() === "el" ? "Γεια σας! Θα ήθελα πληροφορίες για το αγουρέλαιο." : "Hello! I'd like information about your olive oil.");
    $("#viberLink").href = `viber://chat?number=%2B${PHONE}`;
  }

  // ---------- language ----------
  function setLang(l) {
    document.documentElement.lang = l;
    $$(".lang").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setLang === l)));
    document.title = l === "el" ? "Οικογένεια Χαραλαμπόπουλου · Αγουρέλαιο Μεσολογγίου" : "Charalampopoulos Family · Early harvest olive oil from Mesolongi";
    try { localStorage.setItem("lang", l); } catch (e) {}
    refreshLinks();
  }
  $$(".lang").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.setLang)));
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  setLang(saved || ((navigator.language || "el").toLowerCase().startsWith("el") ? "el" : "en"));

  // ---------- menu ----------
  const menu = $("#menu"), menuBtn = $("#menuBtn");
  const toggleMenu = (open) => {
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", String(!open));
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  menuBtn.addEventListener("click", () => toggleMenu(!menu.classList.contains("open")));
  $$("#menu a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggleMenu(false); });

  // ---------- header ----------
  const top = $("#top");
  const onScroll = () => top.classList.toggle("slim", window.scrollY > 80);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- slides ----------
  const slides = $$(".slide"), hexes = $$(".hex");
  let cur = 0;
  const show = (i) => { cur = i; slides.forEach((s, k) => s.classList.toggle("active", k === i)); hexes.forEach((h, k) => h.classList.toggle("active", k === i)); };
  hexes.forEach((h) => h.addEventListener("click", () => { show(+h.dataset.slide); clearInterval(timer); }));
  const timer = setInterval(() => show((cur + 1) % slides.length), 7000);

  // ---------- watercolour oil drops ----------
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const drops = [];
  $$(".drops-host").forEach((host) => {
    const n = Math.round(8 + rnd() * 10);
    for (let i = 0; i < n; i++) {
      const d = document.createElement("span");
      d.className = "drop";
      const big = rnd() < 0.25;
      const s = big ? 18 + rnd() * 26 : 4 + rnd() * 12;
      d.style.width = s + "px";
      d.style.height = s * (0.85 + rnd() * 0.3) + "px";
      d.style.left = rnd() * 100 + "%";
      d.style.top = rnd() * 100 + "%";
      d.style.opacity = (0.35 + rnd() * 0.5).toFixed(2);
      host.appendChild(d);
      drops.push({ el: d, depth: 0.04 + rnd() * 0.14, host });
    }
  });
  if (!reduce) {
    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        for (const d of drops) {
          const r = d.host.getBoundingClientRect();
          if (r.bottom < -200 || r.top > innerHeight + 200) continue;
          d.el.style.transform = `translateY(${(r.top * -d.depth).toFixed(1)}px)`;
        }
        ticking = false;
      });
    }, { passive: true });
  }

  // ---------- reveal on scroll ----------
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el) => io.observe(el));
}
