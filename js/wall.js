// The opening "wall": four solids on sticks, a lamp that follows the pointer,
// and shadows filled with the same textures the live demo uses.
(function () {
  var cv = document.getElementById('lamp'), g = cv.getContext('2d');
  var wall = cv.parentNode, name = document.getElementById('texname'), box = document.getElementById('swatches');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tex = document.createElement('canvas'); tex.width = 512; tex.height = 288;
  var tg = tex.getContext('2d');
  var W, H, dpr, type = 7, lamp = null, aim = null, start = null, seen = true;

  function paint(t) {
    tg.setTransform(.4, 0, 0, .4, 0, 0);
    drawTexture(tg, type, t);
    tg.setTransform(1, 0, 0, 1, 0, 0);
  }

  TEXTURE_NAMES.forEach(function (n, i) {
    var b = document.createElement('button'), c = document.createElement('canvas'), x = c.getContext('2d');
    b.type = 'button'; b.title = n; b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', i === type);
    c.width = c.height = 68;
    x.setTransform(68 / 720, 0, 0, 68 / 720, -280 * 68 / 720, 0);
    drawTexture(x, i, 4);
    b.appendChild(c); box.appendChild(b);
    b.onclick = function () {
      type = i; name.textContent = n;
      [].forEach.call(box.children, function (o, j) { o.setAttribute('aria-pressed', j === i); });
      if (still) frame(0);
    };
  });
  name.textContent = TEXTURE_NAMES[type];

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = wall.clientWidth; H = wall.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    if (still) frame(0);
  }

  // silhouettes in unit space
  var CUBE = [[0,-1],[.9,-.5],[.9,.55],[0,1.05],[-.9,.55],[-.9,-.5]];
  var PYR = [[0,-1.1],[1,.6],[.1,1],[-1,.55]];
  var CYL = [[-.75,-.75],[-.4,-.98],[.4,-.98],[.75,-.75],[.75,.75],[.4,.98],[-.4,.98],[-.75,.75]];

  function poly(pts, x, y, r, a) {
    var p = new Path2D(), c = Math.cos(a), s = Math.sin(a);
    pts.forEach(function (q, i) {
      var px = x + (q[0] * c - q[1] * s) * r, py = y + (q[0] * s + q[1] * c) * r;
      i ? p.lineTo(px, py) : p.moveTo(px, py);
    });
    p.closePath(); return p;
  }
  function circle(x, y, r) { var p = new Path2D(); p.arc(x, y, r, 0, 7); return p; }

  function solids(t) {
    var narrow = W < 800, r = narrow ? Math.min(W * .075, 40) : Math.min(W * .037, H * .065);
    var at = narrow ? [[.17,.76],[.4,.71],[.62,.78],[.8,.72]] : [[.56,.66],[.66,.44],[.76,.69],[.85,.47]];
    return ['cube', 'ball', 'pyr', 'cyl'].map(function (kind, i) {
      var bob = still ? 0 : Math.sin(t * .7 + i * 1.9);
      return { kind: kind, x: at[i][0] * W, y: at[i][1] * H + bob * r * .18, r: r, a: [.12, 0, -.08, .3][i] + bob * .05 };
    });
  }
  function outline(s, x, y, r) {
    return s.kind === 'ball' ? circle(x, y, r * .95) : poly({ cube: CUBE, pyr: PYR, cyl: CYL }[s.kind], x, y, r, s.a);
  }

  function solid(s) {
    var x = s.x, y = s.y, r = s.r;
    g.save();
    if (s.kind === 'ball') {
      var v = g.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r);
      v.addColorStop(0, '#c4ecf8'); v.addColorStop(1, '#63b6d4');
      g.fillStyle = v; g.fill(circle(x, y, r * .95));
    } else {
      g.translate(x, y); g.rotate(s.a);
      var face = function (c, pts) { g.fillStyle = c; g.fill(poly(pts, 0, 0, r, 0)); };
      if (s.kind === 'cube') {
        face('#fbfbf9', [[0,-1],[.9,-.5],[0,0],[-.9,-.5]]);
        face('#d3d3cf', [[-.9,-.5],[0,0],[0,1.05],[-.9,.55]]);
        face('#b4b4b0', [[0,0],[.9,-.5],[.9,.55],[0,1.05]]);
      } else if (s.kind === 'pyr') {
        face('#f8f8f6', [[0,-1.1],[.1,1],[-1,.55]]);
        face('#bcbcb8', [[0,-1.1],[1,.6],[.1,1]]);
      } else {
        var h = g.createLinearGradient(-r * .75, 0, r * .75, 0);
        h.addColorStop(0, '#b6e6f5'); h.addColorStop(1, '#569fbb');
        g.fillStyle = h; g.fill(poly(CYL, 0, 0, r, 0));
      }
    }
    g.restore();
  }

  function stick(x1, y1, x2, y2, w, c) {
    g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  }

  function frame(now) {
    if (start === null) start = now;
    var t = still ? 4 : (now - start) / 1000;
    var narrow = W < 800;
    var rest = [W * (narrow ? .2 : .3) + (still ? 0 : Math.sin(t * .35) * W * .07), H * .94];
    var want = aim || rest;
    if (!lamp || still) lamp = want.slice();
    else { lamp[0] += (want[0] - lamp[0]) * .07; lamp[1] += (want[1] - lamp[1]) * .07; }

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var bg = g.createRadialGradient(W * .68, H * .42, 0, W * .68, H * .42, Math.max(W, H) * .85);
    bg.addColorStop(0, '#f2f2ef'); bg.addColorStop(1, '#d4d4d1');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);

    paint(t);
    var lit = still ? 1 : Math.min(1, Math.max(0, (t - .9) / 1.6));
    var list = solids(t);
    g.lineCap = 'round';

    list.forEach(function (s) {
      var dx = (s.x - lamp[0]) * (narrow ? .12 : .2), dy = (s.y - lamp[1]) * (narrow ? .2 : .34);
      var x = s.x + dx, y = s.y + dy, r = s.r * (narrow ? 1.45 : 1.75);
      stick(x, y, x + (s.x - lamp[0]) * .15, H + 60, s.r * .2, 'rgba(70,71,76,.62)');
      var p = outline(s, x, y, r);
      g.fillStyle = 'rgba(70,71,76,.8)'; g.fill(p);
      if (lit > 0) {
        g.save(); g.clip(p); g.globalAlpha = lit;
        g.drawImage(tex, 112, 0, 288, 288, x - r * 1.25, y - r * 1.25, r * 2.5, r * 2.5);
        g.restore();
      }
    });
    list.forEach(function (s) {
      stick(s.x, s.y + s.r * .7, s.x - s.r * .3, H + 60, s.r * .13, '#c7a97a');
      solid(s);
    });
  }

  function move(e) {
    var b = cv.getBoundingClientRect();
    // kept low and central so the shadows never leave the wall
    aim = [Math.min(W * .75, Math.max(W * .25, e.clientX - b.left)), Math.max(H * .62, e.clientY - b.top)];
    if (still) frame(0);
  }
  wall.addEventListener('pointermove', move);
  wall.addEventListener('pointerdown', move);
  wall.addEventListener('pointerleave', function () { aim = null; });
  addEventListener('resize', size);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(wall);
  size();
  if (!still) requestAnimationFrame(function loop(now) { if (seen && !document.body.classList.contains('demo-open')) frame(now); requestAnimationFrame(loop); });
})();
