// Extracted verbatim from demo/sketch.js so the landing page shows the real textures.
window.TEXTURE_NAMES = [
  'Aurora Drift','Chromatic Sweep','Radial Pulse','Solar Flare','Horizon Tide',
  'Nebula Cloud','Prism Wave','Lava Core','Twilight','Crystal Veil'
];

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
window.drawTexture = drawTexture;
