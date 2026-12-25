// Small motions: people walk the trajectories on the hero map, the cat watches them (or
// your pointer), blinks, and hops when clicked; divider lines draw themselves when reached.
// Skipped entirely for visitors who ask their system for reduced motion.
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("motion");

  // ---------- divider lines ----------
  if (window.IntersectionObserver) {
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

  // ---------- hero ----------
  var live = document.querySelector(".hero-live");
  if (!live) return;
  var paths = document.querySelectorAll(".hero .ping-path");
  var pupils = live.querySelector(".pupils");
  var cat = live.querySelector(".cat");
  var layer = live.querySelector(".walkers");

  // seconds: how long the walk takes, how long to rest before the next one, when to start
  var plans = [
    { walk: 11, rest: 3, start: 4 },
    { walk: 8, rest: 5, start: 7 },
    { walk: 7, rest: 4, start: 2, back: true }, // meets the blocked road (x) and turns around
    { walk: 9, rest: 2.5, start: 0.5, main: true }
  ];
  var walkers = Array.prototype.map.call(paths, function (path, i) {
    var plan = plans[i];
    var c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("r", plan.main ? 3.6 : 2.3);
    c.setAttribute("fill", plan.main ? "var(--gold)" : "var(--ink)");
    if (plan.main) c.setAttribute("stroke", "var(--ink)");
    c.setAttribute("opacity", 0);
    layer.appendChild(c);
    return { plan: plan, path: path, length: path.getTotalLength(), dot: c };
  });

  // Rain over the extreme-weather area; one step of the loop lands exactly on the next drops.
  var drops = "";
  for (var row = -2; row < 6; row++) for (var col = 0; col < 13; col++) {
    drops += "M" + (166 + col * 15 - row * 6) + " " + (272 + row * 24 + (col * 11) % 24) + "l-2 8";
  }
  live.querySelector(".downpour").innerHTML = '<path d="' + drops + '"/>';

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

  function ease(t) { return t * t * (3 - 2 * t); }
  var main = { x: 244, y: 342 };
  function walk(now) {
    walkers.forEach(function (w) {
      var p = w.plan, t = now - p.start;
      if (t < 0) return;
      t = (t % (p.walk + p.rest)) / p.walk;
      if (t > 1) { w.dot.setAttribute("opacity", 0); return; }
      var at = p.back ? 1 - Math.abs(1 - 2 * ease(t)) : ease(t);
      var pt = w.path.getPointAtLength(at * w.length);
      w.dot.setAttribute("cx", pt.x.toFixed(1));
      w.dot.setAttribute("cy", pt.y.toFixed(1));
      w.dot.setAttribute("opacity", Math.min(1, t * 12, (1 - t) * 12).toFixed(2));
      if (p.main) main = pt;
    });
  }

  // The cat's eyes, in hero coordinates: pointer if it moved recently, otherwise the walker.
  var pointer = null, pointerAt = -10, clock = 0, look = { x: 0, y: -4 };
  window.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var box = live.getBoundingClientRect();
    pointer = { x: (e.clientX - box.left) / box.width * 720, y: (e.clientY - box.top) / box.height * 404 };
    pointerAt = clock;
  }, { passive: true });
  function watch() {
    var to = pointer && clock - pointerAt < 3 ? pointer : main;
    var dx = to.x - 455, dy = to.y - 189, d = Math.hypot(dx, dy) || 1, reach = Math.min(d / 12, 4.5);
    look.x += (dx / d * reach - look.x) * 0.12;
    look.y += (dy / d * reach - look.y) * 0.12;
    pupils.setAttribute("transform", "translate(" + look.x.toFixed(2) + " " + look.y.toFixed(2) + ")");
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
    walk(clock);
    orbit(clock);
    watch();
  }
  requestAnimationFrame(frame);
})();
