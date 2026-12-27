// Notes & shares: each card shows its first two entries, and the rest scroll inside the card:
// sideways on wide screens, where entries sit side by side, and downwards on phones.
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

    var more = document.createElement("button");
    more.type = "button";
    more.className = "more";
    more.innerHTML = '<span></span><svg viewBox="0 0 12 14" aria-hidden="true"><path d="M6 1.500C5.600 5 6.300 8 6 12M2 8.500L6 12.300L10 8"/></svg>';
    list.after(more);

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
    function end(li) { return start(li) + (wide.matches ? li.offsetWidth : li.offsetHeight); }
    function at() { return wide.matches ? list.scrollLeft : list.scrollTop; }
    // entries not fully in view yet, further on
    function ahead() {
      var edge = at() + (wide.matches ? list.clientWidth : list.clientHeight);
      return Array.prototype.filter.call(items, function (li) { return end(li) > edge + 3; });
    }
    function update() {
      var left = ahead().length;
      list.classList.toggle("cut", !Array.prototype.some.call(items, function (li) {
        return Math.abs(start(li) - at()) < 4;
      }));
      more.classList.toggle("up", !left);
      more.firstChild.textContent = left ? left + " more" : wide.matches ? "back to the first" : "back up";
    }
    more.addEventListener("click", function () {
      var next = ahead()[0], to = next ? start(next) : 0;
      list.scrollTo({ left: wide.matches ? to : 0, top: wide.matches ? 0 : to, behavior: still.matches ? "auto" : "smooth" });
    });
    list.addEventListener("scroll", update, { passive: true });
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
