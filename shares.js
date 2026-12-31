// Notes & shares: each card shows its first two entries, and the rest scroll inside the card:
// sideways on wide screens, where entries sit side by side, and downwards on phones.
// Page numbers under the card jump to any pair; with an odd count the last page repeats one entry.
// Cards with two entries or fewer stay as they are. Without JavaScript every entry shows.
(function () {
  var SHOWN = 2;
  var wide = matchMedia("(min-width: 601px)"); // same width as in style.css
  var still = matchMedia("(prefers-reduced-motion: reduce)");

  document.querySelectorAll("ul.shares").forEach(function (list) {
    var items = list.children, extra = items.length - SHOWN;
    if (extra < 1) return;

    list.classList.add("scrolls");
    list.tabIndex = 0; // so the arrow keys can scroll it
    list.setAttribute("role", "list");
    list.setAttribute("aria-label", list.parentNode.querySelector("h3").textContent.trim());

    var pages = Math.ceil(items.length / SHOWN), now = 0, goal = -1; // goal: the page a click is scrolling to
    var pager = document.createElement("nav"), arrow = '<svg viewBox="0 0 14 12" aria-hidden="true"><path d="M1.500 6C5 5.600 8 6.300 12 6M8.500 2L12.300 6L8 10"/></svg>';
    pager.className = "pager";
    pager.setAttribute("aria-label", list.getAttribute("aria-label") + " pages");
    function button(name, label, inside, go) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = name;
      b.setAttribute("aria-label", label);
      b.innerHTML = inside;
      b.addEventListener("click", go);
      pager.append(b);
      return b;
    }
    var back = button("prev", "Previous page", arrow, function () { turn(now - 1); });
    var numbers = Array.from({ length: pages }, function (_, p) {
      return button("page", "Page " + (p + 1), '<svg viewBox="0 0 30 28" aria-hidden="true"><path d="M20 4C10 1 3 7 3 14S9 26 16 25S28 19 26 11S17 2 10 5"/></svg><span>' + (p + 1) + "</span>", function () { turn(p); });
    });
    var next = button("next", "Next page", arrow, function () { turn(now + 1); });
    list.after(pager);

    function span(a, b) {
      return items[b].getBoundingClientRect().bottom - items[a].getBoundingClientRect().top;
    }
    function fit() {
      var all = Array.prototype.slice.call(items);
      all.forEach(function (li) { li.style.minHeight = ""; });
      list.style.height = "";
      if (!wide.matches) {
        // every entry gets the height of the tallest, so each stop shows exactly two whole entries
        var tallest = Math.max.apply(null, all.map(function (li) { return li.getBoundingClientRect().height; }));
        all.forEach(function (li) { li.style.minHeight = tallest + "px"; });
        list.style.height = span(0, SHOWN - 1) + "px";
      }
      update();
    }
    function start(li) { return wide.matches ? li.offsetLeft : li.offsetTop; }
    function at() { return wide.matches ? list.scrollLeft : list.scrollTop; }
    // where a page starts
    function top(p) { return start(items[Math.min(p * SHOWN, extra)]); }
    function update() {
      list.classList.toggle("cut", !Array.prototype.some.call(items, function (li) {
        return Math.abs(start(li) - at()) < 4;
      }));
      if (goal >= 0 && Math.abs(top(goal) - at()) < 4) goal = -1; // arrived
      if (goal < 0) {
        // the page whose start is nearest
        now = 0;
        for (var p = 1; p < pages; p++) if (Math.abs(top(p) - at()) < Math.abs(top(now) - at())) now = p;
      }
      mark();
    }
    function mark() {
      numbers.forEach(function (b, p) {
        if (p === now) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
      });
      back.disabled = now === 0;
      next.disabled = now === pages - 1;
    }
    function turn(p) {
      goal = now = Math.max(0, Math.min(p, pages - 1));
      mark();
      var to = top(goal);
      list.scrollTo({ left: wide.matches ? to : 0, top: wide.matches ? 0 : to, behavior: still.matches ? "auto" : "smooth" });
    }
    list.addEventListener("scroll", update, { passive: true });
    // scrolling by hand takes over from a click
    ["wheel", "touchstart", "keydown"].forEach(function (type) {
      list.addEventListener(type, function () { goal = -1; }, { passive: true });
    });
    new ResizeObserver(fit).observe(list.parentNode);
    if (document.fonts) document.fonts.ready.then(fit);
    fit();
  });
})();

// Moving pictures: the clips on screen take turns, one at a time, and pointing at one starts it.
// Visitors who ask for less motion see still pictures.
(function () {
  if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var clips = Array.from(document.querySelectorAll(".shot video")), seen = [], now = null;

  function play(clip) {
    if (now && now !== clip) now.pause();
    now = clip;
    if (!clip) return;
    var started = clip.play();
    if (started) started.catch(function () {}); // refused or interrupted: the picture stays still
  }

  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      seen = seen.filter(function (v) { return v !== e.target; });
      if (e.intersectionRatio >= 0.6) seen.push(e.target);
    });
    seen.sort(function (a, b) { return clips.indexOf(a) - clips.indexOf(b); });
    if (seen.indexOf(now) < 0) play(seen[0] || null);
  }, { threshold: [0, 0.6] });

  clips.forEach(function (clip) {
    watcher.observe(clip);
    clip.addEventListener("ended", function () {
      if (clip === now) play(seen[(seen.indexOf(clip) + 1) % seen.length] || null);
    });
    clip.closest("li").addEventListener("pointerenter", function (e) {
      if (e.pointerType === "mouse" && seen.indexOf(clip) >= 0 && clip !== now) play(clip);
    });
  });
})();
