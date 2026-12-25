// Small motions: a ball of yarn rolls across the hero map, unrolling as it
// goes; a satellite circles the globe; the cat turns its head to watch it (or your pointer), blinks, and hops when clicked.
// Divider lines draw themselves when reached.
// Skipped entirely for visitors who ask their system for reduced motion.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("motion");

  // ---------- divider lines ----------
  if (window.IntersectionObserver) {
    var goodbye = document.querySelector(".goodbye");
    if (goodbye) new IntersectionObserver(function (entries) {
      goodbye.classList.toggle("seen", entries[entries.length - 1].isIntersecting);
    }, { threshold: 1 }).observe(goodbye);

    var drawn = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("seen");
        drawn.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll(".draw").forEach(function (el) {
      drawn.observe(el.closest("svg"));
    });
  }

  // ---------- the cat by the visitor map hops when clicked ----------
  var mapCat = document.querySelector(".map-cat");
  if (mapCat) {
    mapCat.addEventListener("click", function () { mapCat.classList.add("hop"); });
    mapCat.addEventListener("animationend", function (e) {
      if (e.animationName === "hop") mapCat.classList.remove("hop");
    });
  }

  // ---------- hero ----------
  var live = document.querySelector(".hero-live");
  if (!live) return;
  var path = document.querySelector(".hero .yarn-path");
  var pupils = live.querySelector(".pupils"), cat = live.querySelector(".cat"), head = live.querySelector(".head");
  var ball = live.querySelector(".yarn"), line = live.querySelector(".yarn-line");
  line.setAttribute("d", path.getAttribute("d"));

  var R = 8.5, START = 14, END = path.getTotalLength() - 2;
  // unroll, rest, wind back up, rest (seconds)
  var UNROLL = 8, STAY = 2, REWIND = 5, HOME = 1.5, LOOP = UNROLL + STAY + REWIND + HOME;
  var EYES = { x: 455, y: 202 };
  var at = path.getPointAtLength(START), look = { x: 0, y: -4 }, tilt = 0;
  var pointer = null, clock = 0;

  function ease(t) { return t * t * (3 - 2 * t); }

  function roll() {
    var t = clock % LOOP, part;
    if (t < UNROLL) part = ease(t / UNROLL);
    else if (t < UNROLL + STAY) part = 1;
    else if (t < LOOP - HOME) part = 1 - ease((t - UNROLL - STAY) / REWIND);
    else part = 0;
    var s = START + (END - START) * part;
    var p = path.getPointAtLength(s), q = path.getPointAtLength(s + 1);
    // the ball rides on top of the line, touching it where the yarn comes off
    at = { x: p.x + (q.y - p.y) * R, y: p.y - (q.x - p.x) * R };
    ball.setAttribute("transform", "translate(" + at.x.toFixed(1) + " " + at.y.toFixed(1) + ") rotate(" + (s / R * 180 / Math.PI % 360).toFixed(1) + ")");
    ball.setAttribute("opacity", 1);
    line.setAttribute("stroke-dasharray", "0 4 " + Math.max(0, s - 4).toFixed(1) + " 999");
  }

  // The satellite circles the globe on a tilted orbit and disappears behind it.
  var satellite = live.querySelector(".satellite");
  function orbit(now) {
    var a = now / 14 * 2 * Math.PI, tilt = 0.42;
    var u = 92 * Math.cos(a), v = 20 * Math.sin(a);
    var x = u * Math.cos(tilt) - v * Math.sin(tilt), y = u * Math.sin(tilt) + v * Math.cos(tilt);
    var hidden = v < 0 && Math.hypot(x, y) < 70;
    satellite.setAttribute("opacity", hidden ? 0 : 1);
    satellite.setAttribute("transform", "translate(" + (360 + x).toFixed(1) + " " + (105 + y).toFixed(1) + ") rotate(24)");
  }

  // The pointer, if it moved lately, in the drawing's coordinates.
  function point(e) {
    var r = live.getBoundingClientRect();
    pointer = { x: (e.clientX - r.left) / r.width * 720, y: (e.clientY - r.top) / r.height * 404, time: clock };
  }
  window.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") point(e); }, { passive: true });
  window.addEventListener("pointerdown", point, { passive: true });
  function recent() { return pointer && clock - pointer.time < 3; }

  function watch() {
    var to = recent() ? pointer : at;
    var dx = to.x - EYES.x, dy = to.y - EYES.y, d = Math.hypot(dx, dy) || 1, far = Math.min(d / 12, 4.5);
    look.x += (dx / d * far - look.x) * 0.12;
    look.y += (dy / d * far - look.y) * 0.12;
    pupils.setAttribute("transform", "translate(" + look.x.toFixed(2) + " " + look.y.toFixed(2) + ")");
    // the head leans towards whatever it is watching
    tilt += (Math.max(-9, Math.min(9, dx / 14)) - tilt) * 0.08;
    head.setAttribute("transform", "rotate(" + tilt.toFixed(2) + " 105 134)");
  }

  cat.addEventListener("click", function () { cat.classList.add("hop"); });
  cat.addEventListener("animationend", function (e) {
    if (e.animationName === "hop") cat.classList.remove("hop");
  });

  // About 30 steps a second, and only while the map is on screen.
  var visible = true, last = 0;
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      live.classList.toggle("paused", !visible);
    }).observe(live);
  }
  function frame(ms) {
    requestAnimationFrame(frame);
    var gap = ms - last;
    if (gap < 30) return;
    last = ms;
    if (!visible) return;
    clock += Math.min(gap, 100) / 1000;
    roll();
    orbit(clock);
    watch();
  }
  requestAnimationFrame(frame);
})();
