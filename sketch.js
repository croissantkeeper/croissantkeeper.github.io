// Adds GPS pings along each trajectory in the hero map and the margin trail: small dots, slightly
// scattered around the path, the way mobility data looks. A fixed seed keeps the
// drawing the same on every visit.
(function () {
  var paths = document.querySelectorAll(".hero .ping-path, .trail .ping-path");
  if (!paths.length) return;

  var seed = 20261217;
  function rand() {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  }

  var NS = "http://www.w3.org/2000/svg";
  paths.forEach(function (path) {
    var gold = path.getAttribute("stroke") === "var(--gold)";
    var len = path.getTotalLength();
    var step = gold ? 9 : 11;
    for (var d = 4; d < len; d += step * (0.6 + rand() * 0.8)) {
      var pt = path.getPointAtLength(d);
      var c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", (pt.x + (rand() - 0.5) * 5).toFixed(1));
      c.setAttribute("cy", (pt.y + (rand() - 0.5) * 5).toFixed(1));
      c.setAttribute("r", gold ? "1.15" : "0.95");
      c.setAttribute("fill", gold ? "var(--gold)" : "var(--ink)");
      c.setAttribute("opacity", gold ? "0.9" : "0.55");
      path.parentNode.appendChild(c);
    }
  });
})();
