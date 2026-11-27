/* Torbyte – tiny site script. No dependencies, no cookies, no storage, no requests. */
(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* blur-fade reveal */
  const rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach((el) => io.observe(el));
  } else rv.forEach((el) => el.classList.add("in"));

  /* clips: load + play only while visible (saves data and battery) */
  const vids = $$("video[data-src]");
  const load = (v) => { if (!v.src) { v.src = v.dataset.src; } };
  if ("IntersectionObserver" in window) {
    const vo = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) {
        load(v);
        if (!reduce) v.play().catch(() => {});
      } else if (v.src) v.pause();
    }), { rootMargin: "120px", threshold: 0.25 });
    vids.forEach((v) => vo.observe(v));
  } else vids.forEach(load);
  if (reduce) vids.forEach((v) => { v.controls = true; v.removeAttribute("loop"); });

  /* spotlight that follows the pointer on cards */
  let raf = 0;
  $$(".card").forEach((c) => c.addEventListener("pointermove", (e) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", e.clientX - r.left + "px");
      c.style.setProperty("--my", e.clientY - r.top + "px");
      raf = 0;
    });
  }, { passive: true }));

  /* number ticker */
  const tick = (el) => {
    const end = +el.dataset.n, t0 = performance.now(), dur = 1100;
    if (reduce) { el.textContent = end; return; }
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const nums = $$("[data-n]");
  if ("IntersectionObserver" in window) {
    const no = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { tick(e.target); no.unobserve(e.target); }
    }), { threshold: 0.6 });
    nums.forEach((n) => no.observe(n));
  } else nums.forEach((n) => { n.textContent = n.dataset.n; });

  /* "Feuer frei": screen shake, flash and sparks (CSS only, a few nodes) */
  const main = document.querySelector("main");
  $$("[data-fire]").forEach((b) => b.addEventListener("click", (e) => {
    if (reduce) return;
    const x = e.clientX || innerWidth / 2, y = e.clientY || innerHeight / 3;
    main.classList.remove("shake"); void main.offsetWidth; main.classList.add("shake");
    const f = document.createElement("div");
    f.className = "flash"; f.style.setProperty("--fx", x + "px"); f.style.setProperty("--fy", y + "px");
    document.body.appendChild(f); setTimeout(() => f.remove(), 520);
    const cols = ["#ffc93c", "#ff7a1a", "#ff3d4a", "#fff3b0"];
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("i"), a = Math.random() * 6.283, d = 60 + Math.random() * 140;
      s.className = "spark";
      s.style.cssText = `left:${x}px;top:${y}px;--c:${cols[i % 4]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
      document.body.appendChild(s); setTimeout(() => s.remove(), 850);
    }
  }));
  if (main) main.addEventListener("animationend", () => main.classList.remove("shake"));
})();
