// Notes & shares: each card shows its first two entries, and the rest scroll inside the card.
// Cards with two entries or fewer stay as they are. Without JavaScript every entry shows.
(function () {
  var SHOWN = 2;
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
// tall enough for the last stop too; if the next entry would then peek in at the top stop, push it down
      var edge = items[SHOWN - 1];
      edge.style.marginBottom = "";
      var first = span(0, SHOWN - 1), height = Math.max(first, span(extra, items.length - 1));
      var gap = items[SHOWN].getBoundingClientRect().top - edge.getBoundingClientRect().bottom;
      if (height - first > gap) edge.style.marginBottom = height - first + "px";
      list.style.height = height + "px";
      // room at the end, so the last stop also starts with a whole entry
      list.style.paddingBottom = Math.max(0, height - span(extra, items.length - 1)) + "px";
      update();
    }
    // entries not fully in view yet, further down
    function ahead() {
      var bottom = list.scrollTop + list.clientHeight;
      return Array.prototype.filter.call(items, function (li) { return li.offsetTop + li.offsetHeight > bottom + 3; });
    }
    function update() {
      var left = ahead().length;
      list.classList.toggle("cut", !Array.prototype.some.call(items, function (li) {
        return Math.abs(li.offsetTop - list.scrollTop) < 4;
      }));
      more.classList.toggle("up", !left);
      more.firstChild.textContent = left ? left + " more" : "back up";
    }
    more.addEventListener("click", function () {
      var next = ahead()[0];
      list.scrollTo({ top: next ? next.offsetTop : 0, behavior: still.matches ? "auto" : "smooth" });
    });
    list.addEventListener("scroll", update, { passive: true });
    new ResizeObserver(fit).observe(list.parentNode);
    if (document.fonts) document.fonts.ready.then(fit);
    fit();
  });
})();
