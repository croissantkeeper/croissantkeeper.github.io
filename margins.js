// The page as a map: contour lines in both margins, a river down the right one with a paper
// boat that follows the scroll and small scenes along the banks, and paw prints on the left.
// Wide screens only. Everything here is decoration, drawn again whenever the page changes size.
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var box = document.createElement("div");
  box.className = "margins";
  box.setAttribute("aria-hidden", "true");
  document.body.appendChild(box);

  // Each scene fits a 100 x 90 box, ground at y = 25. "say" appears when it is clicked.
  var SCENES = [
    { say: "whoosh", art:
      '<g class="sway"><path d="M-22 25V12M-22 -14L-33 4H-28L-36 14H-8L-16 4H-11z"/></g><g class="sway late"><path d="M6 25V14M6 -6L-3 8H1L-5 16H17L11 8H15z"/></g><path d="M-42 25H34" opacity=".5"/>' +
      '<g class="birds"><path d="M8 -26q4 -5 7 0q4 -5 7 0M24 -34q3 -4 6 0q3 -4 6 0M28 -20q3 -4 5 0q3 -4 5 0"/></g>' },
    { say: "drip drop", art:
      '<path d="M-34 25V9L-23 0L-12 9V25zM-26 25V15H-20V25M-6 25V4H12V25M-1 10H2M5 10H8M-1 16H2M5 16H8M18 25V12L27 5L36 12V25zM24 25V17H30V25M-42 25H42"/>' +
      '<g class="rain" stroke="var(--blue)"><path d="M-24 -20l-2 6M-10 -18l-2 6M4 -20l-2 6M18 -18l-2 6M-17 -9l-2 6M-3 -8l-2 6M11 -9l-2 6M25 -9l-2 6"/></g>' +
      '<g class="drift"><path d="M-26 -23C-34 -23 -34 -34 -25 -34C-23 -43 -9 -44 -5 -38C2 -45 16 -41 16 -34C27 -36 30 -23 21 -23z" style="fill:var(--paper)"/></g>' +
      '<path class="flash" d="M2 -22L-4 -11H1L-3 -1" stroke="var(--gold)" stroke-width="1.8"/>' },
    { say: "splash", art:
      '<g class="stroll"><path d="M-26 -6C-24 -26 16 -26 18 -6C12 -10 7 -10 4 -6C-1 -10 -7 -10 -12 -6C-16 -10 -22 -10 -26 -6z" stroke="var(--red)" style="fill:var(--paper)"/><path d="M-4 -21V8"/>' +
      '<circle cx="-13" cy="2" r="3.500"/><path d="M-13 5.500V15L-17 24M-13 15L-9 24M-13 9L-4 7"/><circle cx="7" cy="4" r="3"/><path d="M7 7V16L4 24M7 16L10 24M7 10L-4 8"/></g>' +
      '<g class="rain" stroke="var(--blue)"><path d="M-36 -24l-2 6M-32 -6l-2 6M28 -22l-2 6M32 -4l-2 6M-37 10l-2 6M26 10l-2 6"/></g><path d="M-34 26q5 -2 10 0M12 27q6 -2 12 0" stroke="var(--blue)"/>' },
    { say: "round and round", art:
      '<g class="storm" stroke="var(--red)"><path d="M0 -10a6 6 0 1 1 -6 6C-6 -18 8 -26 22 -22M0 2a6 6 0 1 1 6 -6C6 10 -8 18 -22 14M-6 -4C-14 -10 -14 -24 -4 -32M6 -4C14 2 14 16 4 24"/></g>' },
    { say: "creak", art:
      '<path d="M-7 25L-4 -10H4L7 25zM-2 25V17H2V25" style="fill:var(--paper)"/><g class="spin"><path d="M0 -12L2 -34H8L4 -12M0 -12L22 -10V-4L0 -8M0 -12L-2 10H-8L-4 -12M0 -12L-22 -14V-20L0 -16"/></g>' +
      '<path d="M-42 25H42M-40 32C-30 27 -20 27 -12 32M-6 32C4 27 14 27 22 32M26 32C31 29 36 29 40 32" stroke="var(--gold)"/>' },
    { say: "moo", art:
      '<path d="M-16 -8C-8 -12 10 -12 18 -9C22 -7 22 4 19 7V22H15V9H-9V22H-13V8C-17 4 -18 -5 -16 -8z" style="fill:var(--cream)"/><path d="M-6 -9C0 -11 4 -5 -1 -3S-11 -4 -6 -9zM8 -1C12 -5 17 0 14 3S5 3 8 -1z" style="fill:var(--seal)" stroke="none"/>' +
      '<path class="swish" d="M20 -7C26 -4 24 4 27 9"/><g class="graze"><path d="M-14 -8C-20 -13 -30 -9 -31 -2C-31 5 -24 6 -20 2L-14 1z" style="fill:var(--cream)"/><path d="M-20 -11l-1 -4M-25 -10l-3 -3"/><circle cx="-24" cy="-4" r="1" style="fill:var(--ink)"/></g>' +
      '<path d="M-40 22l2 -5l2 5M-32 23l2 -4l2 4M28 23l2 -5l2 5M-42 24H38" stroke="var(--gold)"/>' },
    { say: "crackle", art:
      '<path d="M-36 25L-14 -8L8 25zM-14 -8L-19 25M-14 -8L-8 25M-14 -8V-13" style="fill:var(--paper)"/><path d="M18 25L32 20M18 20L32 25M-42 25H40"/><path class="flame" d="M25 20C18 16 24 11 24 5C29 9 32 15 25 20z" stroke="var(--red)"/>' +
      '<g fill="var(--gold)" stroke="none"><circle class="star" cx="-30" cy="-26" r="1.300"/><circle class="star late" cx="4" cy="-32" r="1.500"/><circle class="star" cx="28" cy="-20" r="1.200"/></g>' },
    { say: "ahoy", art:
      '<path class="beam" d="M2 -26L-46 -38V-14z" fill="var(--gold)" stroke="none"/><path d="M-6 25L-3 -20H7L10 25zM-4 -20V-28L2 -33L8 -28V-20" style="fill:var(--paper)"/><path d="M-4.500 0H8.500L9 10H-5z" style="fill:var(--red)" opacity=".7" stroke="none"/>' +
      '<path d="M-22 25C-14 20 18 20 26 25"/><path class="waves" d="M-44 32q5 -4 10 0t10 0t10 0t10 0t10 0t10 0t10 0" stroke="var(--blue)"/>' }
  ];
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

  var river = null, boat = null, paws = [], size = "";
  var seen = window.IntersectionObserver && new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle("paused", !e.isIntersecting); });
  });

  function build() {
    var width = document.documentElement.clientWidth;
    var body = document.body.getBoundingClientRect();
    var height = Math.round(body.bottom + window.scrollY + parseFloat(getComputedStyle(document.body).marginBottom));
    if (size === width + "x" + height) return;
    size = width + "x" + height;
    if (seen) seen.disconnect();
    box.textContent = "";
    river = boat = null;
    paws = [];
    if (width < 1000) return;
    box.style.height = height + "px";
    add("contours", 0, 0, width, height, "0 0 " + width + " " + height, contours(width, height, body.left, body.right));
    if (width < 1100) return;

    // river: it swings from side to side and leaves room for a scene at every bend
    var room = width - body.right, count = Math.min(SCENES.length, Math.floor((height - 160) / 260));
    var bend = (height - 160) / count, swing = room * 0.26, middle = body.right + room / 2;
    river = function (y) { return middle + swing * Math.sin(Math.PI * (y - 60) / bend) + 3 * Math.sin(y / 23) + 2 * Math.sin(y / 11); };
    var l = "", r = "", back = "";
    for (var y = 0; y <= height; y += 10) {
      var half = 4.5 + y / height * 4.5 + Math.sin(y / 37) * 1.5, x = river(y);
      l += (y ? "L" : "M") + (x - half).toFixed(1) + " " + y;
      r += (y ? "L" : "M") + (x + half).toFixed(1) + " " + y;
      back = "L" + (x + half).toFixed(1) + " " + y + back;
    }
    add("river", 0, 0, width, height, "0 0 " + width + " " + height,
      '<path class="water" d="' + l + back + 'z"/><path d="' + l + '"/><path d="' + r + '"/><path class="flow" d="' + r.replace(/([ML])([\d.]+)/g, function (m, c, v) { return c + (v - 6).toFixed(1); }) + '"/>');

    var scale = Math.min(1.05, Math.max(0.8, room / 230)), w = Math.round(100 * scale), h = Math.round(90 * scale);
    for (var k = 0; k < count; k++) {
      var at = 60 + bend * (k + 0.5);
      var side = k % 2 ? 1 : -1; // opposite the river
      var cx = middle + side * room * 0.2;
      cx = Math.max(body.right + w / 2 - 14, Math.min(width - w / 2 - 2, cx));
      // each scene appears once, and the last one is always the lighthouse, where the river ends
      var scene = SCENES[k === count - 1 ? SCENES.length - 1 : k];
      var svg = add("scene", cx - w / 2, at - h / 2, w, h, "-50 -45 100 90", '<g class="art">' + scene.art + "</g>");
      svg.dataset.say = scene.say;
      if (seen) seen.observe(svg);
    }
    boat = add("boat", 0, 0, 38, 32, "-19 -20 38 32", '<g class="bob"><path d="M-15 0H15L9 9H-9zM-8 0L0 -15L8 0M0 -15V0"/></g>');

    // paw prints between the trail and the text
    var tight = body.left < 260, column = body.left - (tight ? 12 : 24); // tight: keep clear of the labels
    for (var p = 0, py = 120; body.left > 190 && py < height - 160; p++, py += 46) {
      var px = column + Math.sin(py / 140) * (tight ? 3 : 9) + (p % 2 ? 1 : -1) * (tight ? 4 : 8);
      var paw = add("paw", px - 8, py, 16, 16, "0 0 20 20", PAW);
      paw.style.transform = "rotate(" + (180 - Math.cos(py / 140) * 14 + (p % 2 ? -8 : 8)).toFixed(0) + "deg)";
      paws.push({ y: py, el: paw });
    }
    move();
  }

  // Scrolling floats the boat downstream and leaves the prints.
  function move() {
    if (!boat) return;
    var view = window.innerHeight, max = Math.max(document.documentElement.scrollHeight - view, 1);
    var part = Math.min(1, Math.max(0, window.scrollY / max));
    var y = Math.min(window.scrollY + view * (0.22 + 0.5 * part), box.offsetHeight - 30);
    var lean = Math.max(-14, Math.min(14, (river(y + 20) - river(y - 20)) * 0.6));
    boat.style.transform = "translate(" + (river(y) - 19).toFixed(1) + "px," + (y - 20).toFixed(1) + "px) rotate(" + lean.toFixed(1) + "deg)";
    var reached = window.scrollY + view * (0.35 + 0.65 * part);
    paws.forEach(function (p) { p.el.classList.toggle("on", p.y < reached); });
  }

  box.addEventListener("click", function (e) {
    var svg = e.target.closest(".scene");
    if (!svg || svg.querySelector(".say")) return;
    var t = document.createElementNS(NS, "text");
    t.setAttribute("class", "say");
    t.setAttribute("x", 0);
    t.setAttribute("y", -34);
    t.setAttribute("text-anchor", "middle");
    t.textContent = svg.dataset.say;
    svg.appendChild(t);
    svg.classList.add("poke");
    setTimeout(function () { t.remove(); svg.classList.remove("poke"); }, 1500);
  });

  var waiting = 0;
  function later() { clearTimeout(waiting); waiting = setTimeout(build, 150); }
  window.addEventListener("scroll", move, { passive: true });
  window.addEventListener("resize", later);
  if (window.ResizeObserver) new ResizeObserver(later).observe(document.body);
  build();
})();
