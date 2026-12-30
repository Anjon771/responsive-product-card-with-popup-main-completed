// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // The plug bumps, flips, bumps, flips back and slides in. The speaker wakes up
  function scene(p) {
    const T = [[0.04, 0.2], [0.3, 0.46], [0.56, 0.74]]; let x = 180, bump = 0, sh = 0;
    T.forEach(([a, b], i) => { const t = part(p, a, b); if (i < 2) { const k = Math.sin(t * Math.PI); x += k * 54; bump = Math.max(bump, k > 0.8 ? 1 : 0); sh += k > 0.8 ? Math.sin(p * 900) * 5 : 0; } else x += t * 142; });
    const f = part(p, 0.21, 0.29) + part(p, 0.47, 0.55), s = Math.cos(Math.PI * f), on = part(p, 0.74, 0.78);
    $("plg").setAttribute("transform", `translate(${x + sh} 320)`); $("flp").setAttribute("transform", `scale(1 ${Math.abs(s) < 0.04 ? 0.04 : Math.abs(s)})`); $("fa").style.opacity = s > 0 ? 1 : 0; $("fb").style.opacity = s > 0 ? 0 : 1;
    $("bub").style.opacity = bump; $("bt").textContent = p < 0.25 ? "No" : "Also no"; $("bt").setAttribute("font-size", p < 0.25 ? 50 : 40); $("eyo").style.opacity = on; $("eyc").style.opacity = 1 - on; $("zz").style.opacity = 1 - part(p, 0.7, 0.75); $("led").setAttribute("fill", on > 0.5 ? "#4dffa6" : "#4a4a55");
    const b = on * Math.max(0, Math.sin(p * 170)); $("con").setAttribute("transform", `translate(452 396) scale(${1 + b * 0.09}) translate(-452 -396)`); $("not").style.opacity = b; $("spk").setAttribute("transform", `translate(0 ${-b * 8})`);
    const l = Math.sin(p * 60) * 9; $("p1").setAttribute("cx", 396 + l); $("p2").setAttribute("cx", 508 + l);
  }
  const AT = [0, 0.24, 0.5, 0.76]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
