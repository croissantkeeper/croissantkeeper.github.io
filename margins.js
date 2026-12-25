// The page as a map: contour lines in both margins, and paw prints wandering down the right one
// as you scroll. Wide screens only. All decoration, drawn again whenever the page changes size.
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var box = document.createElement("div");
  box.className = "margins";
  box.setAttribute("aria-hidden", "true");
  document.body.appendChild(box);

  var PAW = '<path d="M10 9.500c2.600 0 5.200 3.200 5.200 5.700 0 1.900-1.500 2.600-2.900 2.300-1.500-.4-3.100-.4-4.600 0-1.400.3-2.900-.4-2.900-2.300 0-2.500 2.600-5.700 5.200-5.700z"/><ellipse cx="3" cy="9.300" rx="1.800" ry="2.500"/><ellipse cx="7.300" cy="4.800" rx="1.900" ry="2.800"/><ellipse cx="12.700" cy="4.800" rx="1.900" ry="2.800"/><ellipse cx="17" cy="9.300" rx="1.800" ry="2.500"/>';

  function add(cls, x, y, w, h, viewBox, inner) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", cls);
    svg.setAttribute("viewBox", viewBox);
    svg.style.cssText = "left:" + x.toFixed(1) + "px;top:" + y.toFixed(1) + "px;width:" + w + "px;height:" + h + "px";
    svg.innerHTML = inner;
    box.appendChild(svg);
    return svg;
  }

  // The land: a sum of waves, cut at a few heights with marching squares.
  function land(x, y) {
    return Math.sin(x / 91 + 1.3) * Math.cos(y / 127) + 0.8 * Math.sin((x + y) / 173 + 0.6) + 0.5 * Math.cos((x - 1.7 * y) / 109);
  }
  function contours(width, height, left, right) {
    var g = 14, d = "";
    [-1.3, -0.8, -0.3, 0.2, 0.7, 1.2].forEach(function (level) {
      for (var x = 0; x < width; x += g) {
        if (x > left && x + g < right) continue;
        for (var y = 0; y < height - g; y += g) {
          var a = land(x, y) - level, b = land(x + g, y) - level, c = land(x + g, y + g) - level, e = land(x, y + g) - level, p = [];
          if (a * b < 0) p.push([x + g * a / (a - b), y]);
          if (b * c < 0) p.push([x + g, y + g * b / (b - c)]);
          if (e * c < 0) p.push([x + g * e / (e - c), y + g]);
          if (a * e < 0) p.push([x, y + g * a / (a - e)]);
          for (var i = 0; i + 1 < p.length; i += 2) d += "M" + p[i][0].toFixed(1) + " " + p[i][1].toFixed(1) + "L" + p[i + 1][0].toFixed(1) + " " + p[i + 1][1].toFixed(1);
        }
      }
    });
    return '<path d="' + d + '"/>';
  }

  var paws = [], size = "";

  function build() {
    var width = document.documentElement.clientWidth;
    var body = document.body.getBoundingClientRect();
    var height = Math.round(body.bottom + window.scrollY + parseFloat(getComputedStyle(document.body).marginBottom));
    if (size === width + "x" + height) return;
    size = width + "x" + height;
    box.textContent = "";
    paws = [];
    if (width < 1000) return;
    box.style.height = height + "px";
    add("contours", 0, 0, width, height, "0 0 " + width + " " + height, contours(width, height, body.left, body.right));
    if (width < 1100) return;

    // paw prints wander down the right margin, left and right foot in turn
    var room = width - body.right, column = body.right + room * 0.42, swing = Math.min(34, room * 0.12);
    for (var p = 0, py = 120; py < height - 160; p++, py += 46) {
      var foot = p % 2 ? 1 : -1;
      var px = column + Math.sin(py / 170) * swing + foot * 8;
      var paw = add("paw", px - 8, py, 16, 16, "0 0 20 20", PAW);
      var heading = Math.atan(swing / 170 * Math.cos(py / 170)) * 180 / Math.PI;
      paw.style.transform = "rotate(" + (180 - heading - foot * 8).toFixed(0) + "deg)";
      paws.push({ y: py, el: paw });
    }
    move();
  }

  // Scrolling leaves the prints.
  function move() {
    if (!paws.length) return;
    var view = window.innerHeight, max = Math.max(document.documentElement.scrollHeight - view, 1);
    var part = Math.min(1, Math.max(0, window.scrollY / max));
    var reached = window.scrollY + view * (0.35 + 0.65 * part);
    paws.forEach(function (p) { p.el.classList.toggle("on", p.y < reached); });
  }

  var waiting = 0;
  function later() { clearTimeout(waiting); waiting = setTimeout(build, 150); }
  window.addEventListener("scroll", move, { passive: true });
  window.addEventListener("resize", later);
  if (window.ResizeObserver) new ResizeObserver(later).observe(document.body);
  build();
})();
