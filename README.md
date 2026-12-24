# ACID LAB 0.1 — TROLLfx

A virtual overhead projector for live optical interference. Original procedural
transparency patterns, multiplicative light transmission and direct multitouch
manipulation with dedicated clean output. No external assets or network requests.

## Launch
On Raspberry Pi OS with Chromium and the existing Wayland desktop:
```sh
cd Acid.lab
python3 -m http.server 8765 --bind 127.0.0.1
```
Open http://127.0.0.1:8765/ in Chromium on the big touchscreen. Click CRT OUT,
move the resulting window to the composite CRT and double-click it to enter
fullscreen. Press Esc to leave fullscreen. Both windows must share the same browser
profile and origin. No remote service, account or build is needed.

## Play
- Tap a film tile or drag it onto the light table. Eight sheets maximum.
- Move a sheet with a finger, or use two fingers on the same sheet to rotate and scale.
- Each finger retains its assigned sheet until lifted. Grab distinct numbered tabs
  for simultaneous independent manipulation; lock sheets to reach underlying films.
- Select a numbered sheet in the stack to tune its density, opacity, rotation or size.
- Raise/lower, copy, remove, center or clear. Frames only affect the controller.
- The CRT output has no controls or sheet outlines; blackout affects both windows.
- Open two nearly aligned Lines or Rings sheets and slowly rotate/slide one.

## Pi / Codex handoff
- Target: SPECTRA Raspberry Pi 5, labwc Wayland, existing 10-inch touchscreen and
  Composite-1 CRT, plus optional secondary screen. Discover actual output mappings
  with `wlr-randr`; do not alter desktop, touch or video configuration without checking.
- Start the HTTP server bound to localhost; open Chromium via its existing desktop
  session. Confirm GPU acceleration with chrome://gpu and test actual renderer.
- Use the existing touchscreen mapping; do not assume multi-touch is supported.
  Test two independent contacts at once and pinch/rotate on the same film.
- Move projector window to Composite-1 and fullscreen. Confirm correct display,
  aspect letterboxing and that the operator sees the control table. The compositor
  may require manual placement; automatic Wayland output placement is not implemented.
- Check displayed rate/latency in practice; 60 fps is a target, not a claim.
  For high-density patterns CRT aliasing is possible; test density and flicker.
- Do not replace or modify the existing video-synth application.
- If successful, optionally create a separate Acid Lab launcher that starts the local
  server and launches Chromium, preserving existing launchers and display setup.

## Implementation
WebGL 1 fragment shader with derivative-based antialiasing and eight independently
transformed finite square films. Pointer events track touch IDs; same-sheet pinch
transforms are anchored around the other contact. Different sheets have independent
contact groups. BroadcastChannel transmits state to the clean projector window;
rendering occurs independently on each canvas and only on state/size changes.
No saved layouts or motion recording yet. Performance and physical touch behavior
must be validated on hardware. High-contrast optical patterns can be uncomfortable:
stop if they cause discomfort, and avoid rapid modulation of the blackout control.

## Development checks
- `python3 test_shader.py`: passed on Mesa software EGL/GLES2 in the development environment.
- JavaScript syntax checks passed.
- `test.cjs`: browser smoke test covering layer operations, pointer drag, clean
  projection synchronization and blackout. Run with a local Playwright installation
  and browser (`npm install --no-save playwright; npx playwright install chromium`,
  then run the server and `node test.cjs`). Set CHROMIUM_PATH if using a system binary.
  Browser run was blocked in the development environment by a missing Chromium
  executable, so the browser smoke test is provided but not yet passed.

## v0.2 — Liquid Light instrument (experimental)
Open **Liquid Light** from the acetate controller header or directly visit
`http://127.0.0.1:8765/liquid.html`. This is a separate software-only instrument;
existing acetate controls and projection remain untouched apart from the navigation
button. Camera input and mixing the liquid/acetate instruments are intentionally
deferred until the new engine feels right.

### SPECTRA's three displays
- 10-inch: full Liquid Light touchscreen control surface.
- CRT / Composite-1: click **CRT 704 × 432**. Fixed backing render of 704 × 432.
- 7-inch: click **720p OUT**. Fixed backing render of 1280 × 720, scaled/letterboxed
  by the display/window as required (the display's actual native mode may differ).
- Open both output windows if desired; they share a single simulated state, not
  two independent simulations. Drag each to its correct output, double-click
  to enter fullscreen, Esc to exit. No automated Wayland display placement yet.
- No need to change the existing output modes or touch mapping. Confirm actual
  display IDs using `wlr-randr` before arranging windows.

### Play
- **Squish**: press the virtual glass. Each contact creates localized squeeze flow;
  prolonged contact and more fingers increase its effective intensity.
- **Stir**: move individual fingers to advect and swirl the fluid with residual momentum.
- **Dye**: select a color and tap or drag to add droplets.
- **Blow**: localized outward flow with a smaller contact patch.
- Tune pressure, gap, viscosity, interface sharpness (surface tension), and slow rotation.
- Actual pressure is used when a varying force input is available; constant pressure
  uses contact geometry, dwell and finger count as non-calibrated estimates.
- Adjust the physics grid (96/128/192/256 square). Changing grid deliberately reseeds
  the virtual dish; output resolution stays independent.
- Re-form starts with fresh original colored drops; Drain clears the dish.
- Pause stops simulation while still allowing dye injection. Blackout affects both
  projector windows. Guides show operator contacts only.

### Simulation and validation
Original JavaScript 2D phase-and-pigment solver (CPU) with pressure projection,
semi-Lagrangian advection, interface sharpening, approximate capillary force,
oil-dependent drag, circular boundary and local gap displacement. GPU shader
models translucent dyes, phase edges, approximation of meniscus shadows and
highlights. This is a thin-film inspired visual model, **not** a three-dimensional
Navier–Stokes or physically accurate Hele–Shaw solver; true viscous fingering,
separate water dyes, calibrated pressure and analog-like optical imperfections
remain future refinements. Projector frames share packed textures, up to roughly
30 updates per second in the present implementation; UI and physics run separately.

Reference material:
- Liquid Light Lab fast/slow glass demonstration:
  https://www.youtube.com/watch?v=4lrtXwUBzSk
- Liquid Light Lab overhead-projector tutorial:
  https://www.youtube.com/watch?v=sRCtWxj0zIc
- Saffman, *Viscous fingering in Hele-Shaw cells*, JFM (1986), DOI
  https://doi.org/10.1017/S0022112086001088
- Pointer hardware pressure behavior:
  https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/pressure

Run `node test_liquid.cjs` for numerical stability, phase area drift, concurrent
touch forcing, and packing. Run `python3 test_shader.py` for both renderer programs.
An off-screen 704 × 432 liquid frame was rendered successfully in a desktop Mesa
GLES2 software context; JavaScript syntax checks pass. Actual Chromium browser
execution, physical multitouch, frame pacing and performance of both projectors
on SPECTRA are still unverified. Start at 96 or 128 physics resolution; benchmark
before enabling 192 or 256. Avoid installing camera hardware yet.
