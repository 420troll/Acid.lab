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
