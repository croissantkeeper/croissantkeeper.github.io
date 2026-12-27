// The trail in the left margin: the cat walks from home to shelter as the page scrolls,
// and each stop jumps to its section. Without JavaScript the stops are plain links.
(function () {
  var nav = document.querySelector(".trail");
  if (!nav) return;
  var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var path = nav.querySelector(".trail-path");
  var walked = nav.querySelector(".trail-walked");
  var dot = nav.querySelector(".trail-dot");
  var length = path.getTotalLength();
  var last = links.length - 1;
  walked.style.strokeDasharray = length;

  // How far along the path each stop is. The path only ever goes down, so search by height.
  var stops = links.map(function (a) {
    var y = parseFloat(a.dataset.y), lo = 0, hi = length;
    for (var i = 0; i < 20; i++) {
      var mid = (lo + hi) / 2;
      if (path.getPointAtLength(mid).y < y) lo = mid; else hi = mid;
    }
    return lo;
  });

  // Scroll position of each stop. The page can end before a late section reaches the top
  // of the window, so the last stops share out the end of the scroll range.
  var targets = [];
  function measure() {
    var max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    targets = sections.map(function (el, i) {
      if (i === 0) return 0;
      var top = el.getBoundingClientRect().top + window.scrollY - 28;
      return Math.max(0, Math.min(top, max * (1 - 0.15 * (last - i))));
    });
    update();
  }

  function update() {
    var y = window.scrollY, i = 0;
    document.querySelector(".compass").classList.toggle("on", y > window.innerHeight * 0.6);
    while (i < last && y >= targets[i + 1] - 2) i++;
    var at = stops[i], here = i;
    if (i < last) {
      var part = (y - targets[i]) / Math.max(targets[i + 1] - targets[i], 1);
      at += (stops[i + 1] - stops[i]) * Math.min(Math.max(part, 0), 1);
      if (part > 0.75) here = i + 1; // the next section already fills most of the window
    }
    var p = path.getPointAtLength(at);
    dot.setAttribute("transform", "translate(" + p.x + " " + p.y + ")");
    walked.style.strokeDashoffset = length - at;
    links.forEach(function (a, k) {
      if (k === here) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }

  // The compass leads home, like the first stop.
  var compass = document.querySelector(".compass");

  links.concat(compass).forEach(function (a, i) {
    if (a === compass) i = 0;
    a.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: targets[i], behavior: calm ? "auto" : "smooth" });
      sections[i].setAttribute("tabindex", "-1");
      sections[i].focus({ preventScroll: true });
    });
  });

  // Visitors arriving from elsewhere start at the top, even if the link they were given
  // ends in "#notes". Reloading, going back, and new tabs opened from this page are left alone.
  var nav = performance.getEntriesByType("navigation")[0];
  if (location.hash && (!nav || nav.type === "navigate") && document.referrer.indexOf(location.origin + location.pathname) !== 0) {
    history.replaceState(null, "", location.pathname + location.search);
    var top = function () { window.scrollTo({ top: 0, behavior: "instant" }); };
    top();
    window.addEventListener("load", top);
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(document.body);
  measure();
})();
