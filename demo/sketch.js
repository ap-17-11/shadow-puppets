let shadowCam;
let videoDevices = [];
let currentDeviceIndex = 0;
let cameraReady = false;
let featherCanvas, textureCanvas;
let smoothedShadowPts = null;
const LERP_AMOUNT = 0.15;
const NUM_POINTS = 128; // more boundary points = smoother shadow outline and more triangles
let sliderState = { thresh: 80, grid: 6, zoom: 1.0 };
let selectedTexture = 0;
let textureTime = 0;

const TEXTURE_NAMES = [
  'Aurora Drift','Chromatic Sweep','Radial Pulse','Solar Flare','Horizon Tide',
  'Nebula Cloud','Prism Wave','Lava Core','Twilight','Crystal Veil'
];

function setup() {
  createCanvas(1280 + 220, 720);
  featherCanvas = document.createElement('canvas');
  featherCanvas.width = 1280; featherCanvas.height = 720;
  textureCanvas = document.createElement('canvas');
  textureCanvas.width = 1280; textureCanvas.height = 720;
  navigator.mediaDevices.getUserMedia({ video: true })
    .then(stream => {
      stream.getTracks().forEach(t => t.stop());
      return navigator.mediaDevices.enumerateDevices();
    })
    .then(devices => {
      videoDevices = devices.filter(d => d.kind === 'videoinput');
      startCamera(0);
    })
    .catch(() => {
      shadowCam = createCapture(VIDEO);
      shadowCam.size(1280, 720);
      shadowCam.hide();
      cameraReady = true;
    });
}

function startCamera(index) {
  currentDeviceIndex = index;
  if (shadowCam) shadowCam.remove();
  let constraints = videoDevices.length > 0
    ? { video: { deviceId: { exact: videoDevices[index].deviceId }, width: 1280, height: 720 } }
    : VIDEO;
  shadowCam = createCapture(constraints, () => { cameraReady = true; });
  shadowCam.size(1280, 720);
  shadowCam.hide();
  smoothedShadowPts = null;
}

function cycleCamera() {
  if (videoDevices.length < 2) return;
  startCamera((currentDeviceIndex + 1) % videoDevices.length);
}

function mousePressed() {
  if (tryDragSlider(20, 685, 180, 0, 255, 'thresh')) return;
  if (tryDragSlider(230, 685, 180, 2, 20, 'grid')) return;
  if (tryDragSlider(440, 685, 180, 1, 3, 'zoom', true)) return;
  let btnW = 88, btnH = 28, btnY = 632;
  for (let i = 0; i < TEXTURE_NAMES.length; i++) {
    let bx = 20 + i * (btnW + 5);
    if (mouseX > bx && mouseX < bx + btnW && mouseY > btnY && mouseY < btnY + btnH) selectedTexture = i;
  }
  if (mouseX > 228 && mouseX < 308 && mouseY > 600 && mouseY < 622) cycleCamera();
}

function mouseDragged() {
  tryDragSlider(20, 685, 180, 0, 255, 'thresh');
  tryDragSlider(230, 685, 180, 2, 20, 'grid');
  tryDragSlider(440, 685, 180, 1, 3, 'zoom', true);
}

function keyPressed() {
  let n = parseInt(key);
  if (!isNaN(n) && n >= 1 && n <= TEXTURE_NAMES.length) selectedTexture = n - 1;
  if (key === 'c' || key === 'C') cycleCamera();
}

function tryDragSlider(x, y, w, mn, mx, key, isFloat = false) {
  if (mouseY > y - 20 && mouseY < y + 20 && mouseX > x && mouseX < x + w) {
    let t = constrain((mouseX - x) / w, 0, 1);
    let v = mn + t * (mx - mn);
    sliderState[key] = isFloat ? Number(v.toFixed(2)) : Math.floor(v);
    smoothedShadowPts = null;
    return true;
  }
  return false;
}

function getZoomCrop(zoom) {
  zoom = constrain(zoom, 1, 3);
  let sw = 1280 / zoom;
  let sh = 720 / zoom;
  let sx = (1280 - sw) / 2;
  let sy = (720 - sh) / 2;
  return { sx, sy, sw, sh };
}

function drawZoomedCameraToCanvas(ctx, zoom) {
  if (!shadowCam || !shadowCam.elt) return;
  let c = getZoomCrop(zoom);
  ctx.drawImage(shadowCam.elt, c.sx, c.sy, c.sw, c.sh, 0, 0, 1280, 720);
}

function drawTexture(ctx, type, t) {
  let w = 1280, h = 720;
  ctx.clearRect(0, 0, w, h);

  let cx = w / 2 + Math.sin(t * 0.22) * 100;
  let cy = h / 2 + Math.cos(t * 0.18) * 70;
  let maxR = Math.sqrt(w * w + h * h) / 2;

  function radialCore(stops, extraGlowFn) {
    let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
    for (let s of stops) g.addColorStop(s[0], s[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (extraGlowFn) extraGlowFn();
  }

  if (type === 0) {
    // AURORA DRIFT - dark edges, luminous teal/blue center
    radialCore([
      [0.00, 'hsl(165,100%,92%)'],
      [0.10, 'hsl(175,100%,74%)'],
      [0.24, 'hsl(205,95%,56%)'],
      [0.42, 'hsl(255,80%,36%)'],
      [0.64, 'hsl(230,60%,16%)'],
      [0.82, 'hsl(220,50%,8%)'],
      [1.00, 'hsl(215,45%,3%)']
    ], () => {
      ctx.globalCompositeOperation = 'screen';
      let orbs = [
        { bx: .36, by: .42, hue: 150, r: 360 },
        { bx: .65, by: .58, hue: 210, r: 320 },
        { bx: .52, by: .65, hue: 260, r: 280 }
      ];
      for (let o of orbs) {
        let x = (o.bx + Math.sin(t * .18 + o.hue) * .08) * w;
        let y = (o.by + Math.cos(t * .14 + o.hue) * .08) * h;
        let g = ctx.createRadialGradient(x, y, 0, x, y, o.r);
        g.addColorStop(0, `hsla(${o.hue},100%,70%,.28)`);
        g.addColorStop(1, `hsla(${o.hue},90%,35%,0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalCompositeOperation = 'source-over';
    });

  } else if (type === 1) {
    // CHROMATIC SWEEP - rainbow center fading to dark violet edges
    let off = (t * 35) % 360;
    radialCore([
      [0.00, `hsl(${off},100%,94%)`],
      [0.10, `hsl(${(off + 45) % 360},100%,76%)`],
      [0.23, `hsl(${(off + 120) % 360},100%,60%)`],
      [0.40, `hsl(${(off + 210) % 360},95%,45%)`],
      [0.62, `hsl(${(off + 280) % 360},80%,24%)`],
      [0.82, `hsl(${(off + 250) % 360},55%,10%)`],
      [1.00, `hsl(${(off + 260) % 360},45%,4%)`]
    ]);

  } else if (type === 2) {
    // RADIAL PULSE - animated bright core, dark outer ring
    let pulse = Math.sin(t * 1.6) * .10;
    let s1 = Math.max(0.05, Math.min(0.16, 0.10 + pulse));
    let s2 = Math.max(s1 + 0.06, Math.min(0.36, 0.26 + pulse));
    let s3 = Math.max(s2 + 0.08, Math.min(0.60, 0.48 + pulse));
    radialCore([
      [0.00, `hsl(190,100%,${90 + Math.sin(t * 2) * 5}%)`],
      [s1, 'hsl(220,100%,72%)'],
      [s2, 'hsl(265,95%,52%)'],
      [s3, 'hsl(305,80%,30%)'],
      [0.78, 'hsl(270,55%,11%)'],
      [1.00, 'hsl(260,45%,4%)']
    ]);

  } else if (type === 3) {
    // SOLAR FLARE - already lava-like, slightly softened
    let hs = (t * 10) % 30;
    radialCore([
      [0.00, `hsl(${60 + hs},100%,96%)`],
      [0.08, `hsl(${50 + hs},100%,82%)`],
      [0.22, `hsl(${30 + hs},100%,62%)`],
      [0.42, `hsl(${10 + hs},100%,46%)`],
      [0.62, `hsl(${290 + hs},80%,28%)`],
      [0.82, `hsl(${240 + hs},70%,13%)`],
      [1.00, `hsl(${220 + hs},60%,4%)`]
    ]);

  } else if (type === 4) {
    // HORIZON TIDE - ocean glow center, deep navy edges
    radialCore([
      [0.00, 'hsl(180,100%,88%)'],
      [0.12, 'hsl(195,100%,72%)'],
      [0.28, 'hsl(215,92%,54%)'],
      [0.48, 'hsl(245,76%,34%)'],
      [0.68, 'hsl(230,58%,16%)'],
      [0.85, 'hsl(220,48%,8%)'],
      [1.00, 'hsl(215,40%,3%)']
    ], () => {
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        let y = h * (.35 + i * .12 + Math.sin(t * .25 + i) * .03);
        let gr = ctx.createLinearGradient(0, y - h * .12, 0, y + h * .12);
        let hue = 185 + i * 20;
        gr.addColorStop(0, `hsla(${hue},90%,50%,0)`);
        gr.addColorStop(.5, `hsla(${hue},100%,60%,.16)`);
        gr.addColorStop(1, `hsla(${hue},90%,50%,0)`);
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalCompositeOperation = 'source-over';
    });

  } else if (type === 5) {
    // NEBULA CLOUD - bright pink/purple core, black-violet edges
    radialCore([
      [0.00, 'hsl(320,100%,90%)'],
      [0.12, 'hsl(285,100%,74%)'],
      [0.28, 'hsl(240,92%,54%)'],
      [0.48, 'hsl(300,76%,32%)'],
      [0.70, 'hsl(270,58%,14%)'],
      [0.86, 'hsl(260,48%,7%)'],
      [1.00, 'hsl(260,42%,3%)']
    ], () => {
      ctx.globalCompositeOperation = 'screen';
      let clouds = [
        { bx: .42, by: .44, hue: 300, r: 380 },
        { bx: .60, by: .50, hue: 210, r: 320 },
        { bx: .50, by: .65, hue: 180, r: 260 }
      ];
      for (let c of clouds) {
        let x = (c.bx + Math.sin(t * .08 + c.hue) * .06) * w;
        let y = (c.by + Math.cos(t * .09 + c.hue) * .06) * h;
        let g = ctx.createRadialGradient(x, y, 0, x, y, c.r);
        g.addColorStop(0, `hsla(${c.hue},100%,65%,.22)`);
        g.addColorStop(1, `hsla(${c.hue},80%,25%,0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalCompositeOperation = 'source-over';
    });

  } else if (type === 6) {
    // PRISM WAVE - icy white center, prismatic midtones, dark purple edges
    let off = (t * 20) % 360;
    radialCore([
      [0.00, 'hsl(185,100%,96%)'],
      [0.10, `hsl(${(off + 190) % 360},100%,78%)`],
      [0.24, `hsl(${(off + 250) % 360},100%,62%)`],
      [0.42, `hsl(${(off + 320) % 360},92%,46%)`],
      [0.64, `hsl(${(off + 275) % 360},65%,24%)`],
      [0.84, 'hsl(245,50%,9%)'],
      [1.00, 'hsl(240,45%,4%)']
    ], () => {
      ctx.globalCompositeOperation = 'screen';
      let len = Math.sqrt(w * w + h * h);
      for (let i = 0; i < 4; i++) {
        let angle = (i / 4) * Math.PI + t * .12;
        let g = ctx.createLinearGradient(
          cx + Math.cos(angle) * len / 2,
          cy + Math.sin(angle) * len / 2,
          cx - Math.cos(angle) * len / 2,
          cy - Math.sin(angle) * len / 2
        );
        let hue = (i * 70 + t * 18) % 360;
        g.addColorStop(0, `hsla(${hue},100%,70%,0)`);
        g.addColorStop(.5, `hsla(${hue},100%,75%,.12)`);
        g.addColorStop(1, `hsla(${hue},100%,70%,0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalCompositeOperation = 'source-over';
    });

  } else if (type === 7) {
    // LAVA CORE - original favorite style
    let pulse = Math.sin(t * 1.5) * .12;
    let s1 = Math.max(0.01, Math.min(0.12, 0.06 + pulse));
    let s2 = Math.max(s1 + 0.02, Math.min(0.28, 0.18 + pulse));
    let s3 = Math.max(s2 + 0.02, Math.min(0.48, 0.35 + pulse));
    let g = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
    g.addColorStop(0,    `hsl(60,100%,${90 + pulse * 8}%)`);
    g.addColorStop(s1,   `hsl(50,100%,75%)`);
    g.addColorStop(s2,   `hsl(30,100%,55%)`);
    g.addColorStop(s3,   `hsl(10,100%,40%)`);
    g.addColorStop(0.55, `hsl(0,80%,20%)`);
    g.addColorStop(0.75, `hsl(10,60%,8%)`);
    g.addColorStop(1,    `hsl(20,40%,3%)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'screen';
    let cx2 = w * .3 + Math.cos(t * .3) * 80;
    let cy2 = h * .6 + Math.sin(t * .35) * 60;
    let g2 = ctx.createRadialGradient(cx2, cy2, 0, cx2, cy2, 280);
    g2.addColorStop(0, `hsla(20,100%,50%,.5)`);
    g2.addColorStop(.5, `hsla(10,90%,30%,.3)`);
    g2.addColorStop(1, `hsla(0,80%,10%,0)`);
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';

  } else if (type === 8) {
    // TWILIGHT - sunset glow center, midnight edges
    let phase = t * .15;
    let topHue = (225 + Math.sin(phase) * 20) % 360;
    let midHue = (285 + Math.sin(phase + 1) * 30) % 360;
    let warmHue = (32 + Math.sin(phase + 2) * 15) % 360;
    radialCore([
      [0.00, `hsl(${warmHue},100%,82%)`],
      [0.14, `hsl(${midHue},86%,60%)`],
      [0.34, `hsl(${midHue},76%,38%)`],
      [0.58, `hsl(${topHue},65%,20%)`],
      [0.80, `hsl(${topHue},55%,9%)`],
      [1.00, `hsl(${topHue},45%,4%)`]
    ]);

  } else if (type === 9) {
    // CRYSTAL VEIL - pale crystal center, dark glassy edges
    let hue = (185 + t * 10) % 360;
    radialCore([
      [0.00, `hsl(${hue},100%,96%)`],
      [0.12, `hsl(${hue + 12},100%,82%)`],
      [0.30, `hsl(${hue + 35},88%,62%)`],
      [0.52, `hsl(${hue + 70},68%,34%)`],
      [0.74, `hsl(${hue + 90},48%,14%)`],
      [0.88, `hsl(${hue + 100},42%,7%)`],
      [1.00, `hsl(${hue + 110},38%,3%)`]
    ], () => {
      ctx.globalCompositeOperation = 'screen';
      let len = Math.sqrt(w * w + h * h);
      for (let i = 0; i < 6; i++) {
        let angle = (i / 6) * Math.PI + t * .04;
        let g = ctx.createLinearGradient(
          cx + Math.cos(angle) * len / 2,
          cy + Math.sin(angle) * len / 2,
          cx - Math.cos(angle) * len / 2,
          cy - Math.sin(angle) * len / 2
        );
        g.addColorStop(0, `hsla(${hue + i * 18},90%,80%,0)`);
        g.addColorStop(.5, `hsla(${hue + i * 18},100%,88%,.10)`);
        g.addColorStop(1, `hsla(${hue + i * 18},90%,80%,0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.globalCompositeOperation = 'source-over';
    });
  }
}

function rectBoundaryPoints(w, h, n) {
  let perimeter = 2 * (w + h), step = perimeter / n, pts = [];
  for (let i = 0; i < n; i++) {
    let d = i * step, x, y;
    if      (d < w)     { x = d;          y = 0;           }
    else if (d < w + h) { x = w;          y = d - w;       }
    else if (d < 2*w+h) { x = w-(d-w-h);  y = h;           }
    else                { x = 0;          y = h-(d-2*w-h); }
    pts.push({ x, y });
  }
  return pts;
}

function smoothPoints(pts, radius) {
  let n = pts.length;
  return pts.map((_, i) => {
    let sx = 0, sy = 0;
    for (let j = -radius; j <= radius; j++) {
      let idx = (i + j + n) % n;
      sx += pts[idx].x;
      sy += pts[idx].y;
    }
    return { x: sx / (2 * radius + 1), y: sy / (2 * radius + 1) };
  });
}

function lerpPoints(a, b, t) {
  return a.map((pt, i) => ({ x: lerp(pt.x, b[i].x, t), y: lerp(pt.y, b[i].y, t) }));
}

function centroid(pts) {
  let sx = 0, sy = 0;
  for (let p of pts) {
    sx += p.x;
    sy += p.y;
  }
  return { x: sx / pts.length, y: sy / pts.length };
}

function resamplePoints(pts, n) {
  let totalLen = 0, lengths = [];
  for (let i = 0; i < pts.length; i++) {
    let j = (i + 1) % pts.length;
    let d = dist(pts[i].x, pts[i].y, pts[j].x, pts[j].y);
    lengths.push(d);
    totalLen += d;
  }
  let step = totalLen / n, result = [], accumulated = 0, seg = 0;
  for (let i = 0; i < n; i++) {
    let target = i * step;
    while (seg < lengths.length - 1 && accumulated + lengths[seg] < target) {
      accumulated += lengths[seg];
      seg++;
    }
    let tt = (target - accumulated) / lengths[seg];
    let j = (seg + 1) % pts.length;
    result.push({ x: lerp(pts[seg].x, pts[j].x, tt), y: lerp(pts[seg].y, pts[j].y, tt) });
  }
  return result;
}

function getShadowOutline(thresh, grid, numPoints) {
  if (!shadowCam || !shadowCam.elt) return null;

  let zCtx = featherCanvas.getContext('2d');
  drawZoomedCameraToCanvas(zCtx, sliderState.zoom);
  let zoomPixels = zCtx.getImageData(0, 0, 1280, 720).data;
  if (!zoomPixels || zoomPixels.length === 0) return null;

  let cols = Math.floor(1280 / grid), rows = Math.floor(720 / grid);
  let darkGrid = new Array(cols * rows).fill(false);

  for (let gx = 0; gx < cols; gx++) {
    for (let gy = 0; gy < rows; gy++) {
      let px = gx * grid + Math.floor(grid / 2);
      let py = gy * grid + Math.floor(grid / 2);
      let idx = (px + py * 1280) * 4;
      if (idx + 2 >= zoomPixels.length) continue;
      let b = (zoomPixels[idx] + zoomPixels[idx + 1] + zoomPixels[idx + 2]) / 3;
      if (b < thresh) darkGrid[gx + gy * cols] = true;
    }
  }

  let labels = new Int32Array(cols * rows).fill(-1);
  let clusterSizes = [];
  let label = 0;

  for (let gx = 0; gx < cols; gx++) {
    for (let gy = 0; gy < rows; gy++) {
      let idx = gx + gy * cols;
      if (!darkGrid[idx] || labels[idx] !== -1) continue;

      let queue = [idx];
      labels[idx] = label;
      let size = 0;

      while (queue.length > 0) {
        let cur = queue.shift();
        size++;
        let cx = cur % cols;
        let cy = Math.floor(cur / cols);
        for (let nn of [cx + 1 + cy * cols, cx - 1 + cy * cols, cx + (cy + 1) * cols, cx + (cy - 1) * cols]) {
          let nx = nn % cols;
          let ny = Math.floor(nn / cols);
          if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
          if (!darkGrid[nn] || labels[nn] !== -1) continue;
          labels[nn] = label;
          queue.push(nn);
        }
      }

      clusterSizes.push({ label, size });
      label++;
    }
  }

  if (clusterSizes.length === 0) return null;
  clusterSizes.sort((a, b) => b.size - a.size);
  let largestLabel = clusterSizes[0].label;
  let clusterPixels = [];

  for (let gx = 0; gx < cols; gx++) {
    for (let gy = 0; gy < rows; gy++) {
      if (labels[gx + gy * cols] === largestLabel) {
        clusterPixels.push({ x: gx * grid, y: gy * grid });
      }
    }
  }

  let sumX = 0, sumY = 0;
  for (let p of clusterPixels) {
    sumX += p.x;
    sumY += p.y;
  }

  let cx = sumX / clusterPixels.length;
  let cy = sumY / clusterPixels.length;
  let clusterSet = new Set(clusterPixels.map(p => p.x + ',' + p.y));
  let outlinePoints = [];

  for (let i = 0; i < numPoints; i++) {
    let angle = (i / numPoints) * Math.PI * 2 - Math.PI / 2;
    let bestX = cx, bestY = cy;

    for (let r = 0; r < 800; r += grid) {
      let rx = cx + Math.cos(angle) * r;
      let ry = cy + Math.sin(angle) * r;
      let px = Math.floor(rx / grid) * grid;
      let py = Math.floor(ry / grid) * grid;
      if (px < 0 || px >= 1280 || py < 0 || py >= 720) break;
      if (clusterSet.has(px + ',' + py)) {
        bestX = rx;
        bestY = ry;
      }
    }

    outlinePoints.push({ x: bestX, y: bestY });
  }

  return smoothPoints(outlinePoints, 3);
}

function drawSmoothedCurve(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
  for (let i = 1; i < pts.length; i++) {
    let j = (i + 1) % pts.length;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[j].x) / 2, (pts[i].y + pts[j].y) / 2);
  }
  ctx.closePath();
}

function computeAffine(sx0, sy0, sx1, sy1, sx2, sy2, dx0, dy0, dx1, dy1, dx2, dy2) {
  let denom = sx0 * (sy1 - sy2) + sx1 * (sy2 - sy0) + sx2 * (sy0 - sy1);
  if (Math.abs(denom) < .01) return null;

  let a = (dx0 * (sy1 - sy2) + dx1 * (sy2 - sy0) + dx2 * (sy0 - sy1)) / denom;
  let c = (dx0 * (sx2 - sx1) + dx1 * (sx0 - sx2) + dx2 * (sx1 - sx0)) / denom;
  let e = (dx0 * (sx1 * sy2 - sx2 * sy1) + dx1 * (sx2 * sy0 - sx0 * sy2) + dx2 * (sx0 * sy1 - sx1 * sy0)) / denom;
  let b = (dy0 * (sy1 - sy2) + dy1 * (sy2 - sy0) + dy2 * (sy0 - sy1)) / denom;
  let d = (dy0 * (sx2 - sx1) + dy1 * (sx0 - sx2) + dy2 * (sx1 - sx0)) / denom;
  let f = (dy0 * (sx1 * sy2 - sx2 * sy1) + dy1 * (sx2 * sy0 - sx0 * sy2) + dy2 * (sx0 * sy1 - sx1 * sy0)) / denom;

  return [a, b, c, d, e, f];
}

function meshWarp(srcImg, srcPts, srcCen, dstPts, dstCen, ctx) {
  // Smoother warp: instead of one big fan of triangles from the center,
  // build several inner rings between the center and the outline.
  // This creates many smaller triangles and reduces faceted/pinched distortion.
  const rings = 3;
  let n = srcPts.length;

  function makeRings(center, pts) {
    let all = [];
    all.push(new Array(n).fill(null).map(() => ({ x: center.x, y: center.y })));
    for (let r = 1; r <= rings; r++) {
      let amt = r / rings;
      all.push(pts.map(p => ({
        x: lerp(center.x, p.x, amt),
        y: lerp(center.y, p.y, amt)
      })));
    }
    return all;
  }

  function drawWarpTri(s0, s1, s2, d0, d1, d2) {
    let m = computeAffine(
      s0.x, s0.y, s1.x, s1.y, s2.x, s2.y,
      d0.x, d0.y, d1.x, d1.y, d2.x, d2.y
    );
    if (!m) return;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(d0.x, d0.y);
    ctx.lineTo(d1.x, d1.y);
    ctx.lineTo(d2.x, d2.y);
    ctx.closePath();
    ctx.clip();
    ctx.transform(m[0], m[1], m[2], m[3], m[4], m[5]);
    ctx.drawImage(srcImg, 0, 0);
    ctx.restore();
  }

  let srcRings = makeRings(srcCen, srcPts);
  let dstRings = makeRings(dstCen, dstPts);

  for (let i = 0; i < n; i++) {
    let j = (i + 1) % n;

    // center to first inner ring
    drawWarpTri(srcRings[0][i], srcRings[1][i], srcRings[1][j], dstRings[0][i], dstRings[1][i], dstRings[1][j]);

    // inner rings to outer edge
    for (let r = 1; r < rings; r++) {
      let s00 = srcRings[r][i];
      let s01 = srcRings[r][j];
      let s10 = srcRings[r + 1][i];
      let s11 = srcRings[r + 1][j];

      let d00 = dstRings[r][i];
      let d01 = dstRings[r][j];
      let d10 = dstRings[r + 1][i];
      let d11 = dstRings[r + 1][j];

      drawWarpTri(s00, s10, s11, d00, d10, d11);
      drawWarpTri(s00, s11, s01, d00, d11, d01);
    }
  }
}

function drawPanel(label, drawFn, panelX, panelY, panelW, panelH) {
  fill(30);
  noStroke();
  rect(panelX, panelY, panelW, panelH, 4);
  fill(200);
  noStroke();
  textSize(9);
  textAlign(LEFT);
  text(label, panelX + 4, panelY + 10);

  let contentY = panelY + 13;
  let contentH = panelH - 13;

  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(panelX, contentY, panelW, contentH);
  drawingContext.clip();
  drawFn(panelX, contentY, panelW, contentH);
  drawingContext.restore();
}

function drawSliderUI(label, val, mn, mx, x, y, w) {
  let tt = (val - mn) / (mx - mn);
  let knobX = x + tt * w;
  stroke(80);
  strokeWeight(2);
  line(x, y, x + w, y);
  stroke(255);
  strokeWeight(2);
  line(x, y, knobX, y);
  fill(255);
  noStroke();
  circle(knobX, y, 12);
  fill(220);
  noStroke();
  textSize(11);
  textAlign(LEFT);
  text(label + ': ' + val, x, y - 8);
}

function draw() {
  background(20);
  textureTime += 0.016;

  if (!cameraReady || !shadowCam) {
    fill(255);
    textSize(22);
    textAlign(CENTER, CENTER);
    text('Waiting for camera...', width / 2, height / 2);
    fill(140);
    textSize(14);
    text('Allow camera access in your browser', width / 2, height / 2 + 35);
    return;
  }

  let thresh = sliderState.thresh;
  let grid = sliderState.grid;
  let zoom = sliderState.zoom;

  drawingContext.save();
  drawZoomedCameraToCanvas(drawingContext, zoom);
  drawingContext.restore();
  filter(GRAY);

  let rawShadowPts = getShadowOutline(thresh, grid, NUM_POINTS);
  if (!rawShadowPts) {
    fill(255);
    noStroke();
    textSize(20);
    textAlign(LEFT);
    text('No shadow detected - adjust Threshold slider', 20, 30);
    drawControls(thresh, grid, zoom);
    return;
  }

  if (!smoothedShadowPts) smoothedShadowPts = rawShadowPts;
  else smoothedShadowPts = lerpPoints(smoothedShadowPts, rawShadowPts, LERP_AMOUNT);

  let shadowCen = centroid(smoothedShadowPts);
  let dstPts = resamplePoints(smoothedShadowPts, NUM_POINTS);

  let tCtx = textureCanvas.getContext('2d');
  drawTexture(tCtx, selectedTexture, textureTime);

  let srcCen = { x: 640, y: 360 };
  let srcPts = rectBoundaryPoints(1280, 720, NUM_POINTS);
  meshWarp(textureCanvas, srcPts, srcCen, dstPts, shadowCen, drawingContext);

  let panelW = 200;
  let panelH = 162;
  let gap = 8;
  let px = 1285;

  drawPanel('1. Texture: ' + TEXTURE_NAMES[selectedTexture], (x, y, w, h) => {
    drawingContext.drawImage(textureCanvas, x, y, w, h);
  }, px, 10, panelW, panelH);

  drawPanel('2. Shadow Outline', (x, y, w, h) => {
    let c = getZoomCrop(sliderState.zoom);
    drawingContext.drawImage(shadowCam.elt, c.sx, c.sy, c.sw, c.sh, x, y, w, h);
    let sx = w / 1280;
    let sy = h / 720;
    drawingContext.save();
    drawingContext.translate(x, y);
    drawingContext.scale(sx, sy);
    drawSmoothedCurve(drawingContext, smoothedShadowPts);
    drawingContext.fillStyle = 'rgba(255,0,0,0.5)';
    drawingContext.fill();
    drawingContext.strokeStyle = '#ff0000';
    drawingContext.lineWidth = 2;
    drawingContext.stroke();
    drawingContext.restore();
  }, px, 10 + panelH + gap, panelW, panelH);

  drawPanel('3. Warped Texture', (x, y, w, h) => {
    drawingContext.fillStyle = '#000';
    drawingContext.fillRect(x, y, w, h);
    drawingContext.drawImage(textureCanvas, 0, 0, 1280, 720, x, y, w, h);
  }, px, 10 + (panelH + gap) * 2, panelW, panelH);

  drawPanel('4. Shadow Mask', (x, y, w, h) => {
    drawingContext.fillStyle = '#000';
    drawingContext.fillRect(x, y, w, h);
    let sx = w / 1280;
    let sy = h / 720;
    drawingContext.save();
    drawingContext.translate(x, y);
    drawingContext.scale(sx, sy);
    drawSmoothedCurve(drawingContext, smoothedShadowPts);
    drawingContext.clip();
    let c = getZoomCrop(sliderState.zoom);
    drawingContext.drawImage(shadowCam.elt, c.sx, c.sy, c.sw, c.sh, 0, 0, 1280, 720);
    drawingContext.restore();
  }, px, 10 + (panelH + gap) * 3, panelW, panelH);

  drawControls(thresh, grid, zoom);
}

function drawControls(thresh, grid, zoom) {
  let btnW = 88;
  let btnH = 28;
  let btnY = 632;

  for (let i = 0; i < TEXTURE_NAMES.length; i++) {
    let bx = 20 + i * (btnW + 5);
    let active = i === selectedTexture;
    fill(active ? 220 : 50);
    stroke(active ? 255 : 100);
    strokeWeight(1);
    rect(bx, btnY, btnW, btnH, 4);
    fill(active ? 20 : 180);
    noStroke();
    textSize(10);
    textAlign(CENTER);
    text((i + 1) + ' ' + TEXTURE_NAMES[i], bx + btnW / 2, btnY + 17);
  }

  let camLabel = videoDevices.length > 0
    ? 'Cam ' + (currentDeviceIndex + 1) + '/' + videoDevices.length + ': ' +
      ((videoDevices[currentDeviceIndex] && videoDevices[currentDeviceIndex].label) || 'Camera').slice(0, 26)
    : 'Camera active';

  fill(40);
  stroke(100);
  strokeWeight(1);
  rect(20, 600, 200, 22, 4);
  fill(180);
  noStroke();
  textSize(10);
  textAlign(LEFT);
  text(camLabel, 26, 615);

  if (videoDevices.length > 1) {
    fill(30, 30, 60);
    stroke(80, 80, 180);
    strokeWeight(1);
    rect(228, 600, 80, 22, 4);
    fill(160);
    noStroke();
    textSize(10);
    textAlign(CENTER);
    text('C: switch', 268, 615);
  }

  fill(150);
  noStroke();
  textSize(10);
  textAlign(LEFT);
  text('Press 1-0 or click buttons  |  C to switch camera', 20, 628);

  drawSliderUI('Threshold', thresh, 0, 255, 20, 685, 180);
  drawSliderUI('Grid', grid, 2, 20, 230, 685, 180);
  drawSliderUI('Camera Zoom', zoom.toFixed(2) + 'x', 1, 3, 440, 685, 180);
}
