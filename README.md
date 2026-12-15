# Shadow Puppets

Real-time p5.js piece: a webcam finds the outline of a physical shadow, and animated procedural textures are warped onto it with a triangle-mesh affine warp.

**Live site:** https://ap-17-11.github.io/shadow-puppets/
The live demo is on the same page: use the Website / Demo switch.

## How it works
1. Webcam frame → threshold on brightness → grid-sampled dark mask
2. Flood fill → largest cluster → 128-point ray-cast outline → smoothing + temporal lerp
3. A procedural texture (1280×720) is sampled as a mesh (centre + 3 rings), and each triangle is affine-warped onto the matching triangle of the shadow outline
4. The warped result is composited over the greyscale camera view

## Controls
| Input | Action |
|---|---|
| Buttons, or `1`–`9` | Choose texture |
| `C` | Switch camera |
| Threshold slider | Shadow darkness cut-off |
| Grid slider | Sampling step (detail vs speed) |
| Camera Zoom | 1–3× centred crop |

## Run locally
The camera needs `localhost` or HTTPS.

```
python3 -m http.server 8000   # then open http://localhost:8000/
```

## Layout
- `index.html`: landing page (`js/wall.js` draws the interactive shadows, using `js/textures.js`)
- `demo/`: the sketch (`sketch.js`), shown inside the page by `js/view.js`
- `js/textures.js`: the ten textures, extracted from `demo/sketch.js`
- `vendor/p5.min.js`: p5.js 1.9.0
- `assets/`: styles, Space Grotesk (SIL OFL), photos
