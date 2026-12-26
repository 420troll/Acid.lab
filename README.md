# ACID LAB 0.14 — TROLLfx

## Fine rims and fixed-size gestures

Liquid Light keeps the 1967 lamp, colour mixing and bubble motion. The new rim follows the dye boundary with a narrower, translucent line. The rear edge is more closely aligned with the front optics.

Test a spread and a quarter turn in Frames and Overhead. Verify that a spread alone leaves position and size unchanged, that the twist records rotation without a size track, and that lifting one finger resumes sliding.

## Coloured bubbles

Start with **1967**, **L4 Both**, **Front → Tide** and **Rear → Ember**. The two menus each have nine single dyes plus four mixes. Tide combines cyan, azure, green and violet. Ember uses gold, amber, scarlet and magenta. Carnival mixes cyan, magenta, gold and green. Twilight mixes violet, magenta, azure and scarlet. Change either menu live to recolour the bubbles in place.

For a mixing test, choose Cyan and Yellow and set both ink strengths to 100%. Where the planes cross, the same light passes through both dyes. The shader adds their optical densities per RGB channel, then applies the lamp colour in the optical modes. This approximates transparent filters. It does not model measured pigment spectra. The overlap goes green and the two dyes reappear as they separate.

Each bubble keeps a dye slot while it moves. Neighbours on the same glass attract at close range and push apart on contact. Smaller droplets yield more. Bubbles on separate sheets can cross freely. This is a particle approximation with soft contacts. It does not simulate bursting or permanent fusion.

## Optical modes

Open Liquid Light. The top menu selects Classic (0.10), 1967 (warm lamp, default), Microscope (neutral lamp, narrow highlights) or Cosmic (strong dispersion). The L1–L4 selector controls which inks are visible. Start at L4, then try refraction at 0, 85 and 150 while a bubble crosses an oil edge. Glass gap also changes how far the refracted ray travels. Refraction has no effect in Classic.

The optical modes soften the bead outlines with directional highlights from both curved interfaces. The hybrid shader follows one viewing ray through sampled bubble and oil normals to the rear ink. It approximates edge lighting and colour dispersion. It does not compute full path tracing or photon caustics. Live samples once per pixel. HQ 4× averages four subpixel rays on each display in the three optical modes. Use Live on the Pi until you have measured the frame rate. Classic bypasses the optical passes. Preview width is capped at 1024 pixels in the new modes. The CRT remains 704 × 432.

## Pressure and stability

Start at 45% pressure. The response curve is 0.12 + 0.65x + 0.65x² for x between 0 and 1. The old midpoint is near 81% on this scale. Whirl and Bloom take their spin direction from the side where each finger lands.

Squish models a compliant plate with a local gap per contact. Closing the gap pushes oil outward. A steady hold stops pumping and releasing the glass generates a weaker return flow. The response is tuned for performance and is not calibrated to physical force. Viscous damping and settling remain in the grid solver.

On SPECTRA, hold Squish at one point for five seconds. Check for a stable outline, release and try Whirl across the centre line. Compare Live and HQ 4× in Microscope with the same tray, including the CRT frame rate and small highlights around overlapping beads.

## Codex handoff for SPECTRA

1. Fetch `chatgpt/acid-lab-v03` from `420troll/Acid.lab`. Verify the requested commit, compare with the running copy on SPECTRA and preserve any Pi-only changes. Back up the running files before updating. This is a static web app with no Pi build step.
2. Update the app served from `/home/troll/Acid.lab`. Preserve the dedicated Chromium profile, labwc rules, touch mappings and launcher. Restart only ACID LAB via `/home/troll/.local/bin/acid-lab-launch` in troll's desktop session. Reloading clears in-memory loops. Leave unrelated Chromium sessions and HDMI-A-1 alone.
3. Verify the controller on HDMI-A-2 and the clean 704 × 432 program on Composite-1, with accelerated rendering. Check Classic, 1967, Microscope and Cosmic on both screens. Record CRT FPS for each. Check Liquid Light L1–L4 while stirring, blackout, and return to Acetate. Check that the existing projector follows without opening extra windows.
4. Check M1, M2, M6 and M8 under Moiré. Test pause, erase and re-record. Check two, four and eight moving layers using the timing procedure below. Report controller and projector rates, message age and any stalls. Close any temporary debugging listener.
5. Leave Liquid Light running in L4 Both with 1967 selected, Tide in front, Ember behind and Bubble drift at 12 with the controller ready to play. Report the installed commit and any unverified hardware checks.

## Recall the preview settings

**Moiré → Demo • replace stack** loads M1–M8. This replaces all films and their recordings. Each pair uses the preview palette and a six-second slide and rotation on the upper film. The path closes on itself with slew off. Pause, erase or overdub it like a hand-recorded loop. Lamp and feedback remain under live control. Use the startup lamp and feedback settings for the preview look.

**Liquid Light** has L1 Plain, L2 Front, L3 Rear and L4 Both. Switching changes only the two ink amounts. The selected dye, simulation and motion continue. The preview's finger gestures are not replayed. Moving either slider away from a preset shows Custom.

Restart the controller and the /?output=1 projector together. Both use renderer revision 14 and the existing v6 channels. Existing labwc placement and launcher URLs still apply.

## Moiré and Liquid Light

Choose **Moiré**. **Pair** adds two independently playable copies of the same design, offset slightly in position, rotation and scale. Tap **Pair** to switch to **Single**. Adding a pair needs two free slots. To start fresh, tap **Add layer** until it reads **Solo • replace stack**. The next pattern replaces all films and their loops. Return to **Add layer** to keep that pair while adding more.

Try Ripple Disc in Monochrome, Cyclone in Lagoon or Vega in Lagoon. Rotate only the upper sheet a few degrees, then record a short movement. Wave, cycles, density and phase change the spacing of the interference.

In Liquid Light, choose **Front** and **Rear** colours independently from the footer. **Front ink** and **Rear ink** set their strengths. Each dye drop seeds both bubble layers. The upper layer has a sharper edge and moves faster. The lower layer has a softer rim. The shifted oil image has been removed.

After the last touch, momentum decays for 1.2 simulation seconds. The oil and its pigment then stay fixed until the next gesture. **Bubble drift** drives local currents and individual wandering within both layers even after the oil settles. Centre it at zero for a still tray or reverse it with negative values. On SPECTRA, stir and release, check for a stable oil outline after two seconds, and watch the beads for at least 30 seconds on both displays. Check zero drift and touch response after settling.

## Overhead shortcuts

Tap the dot of the film you want to edit. **ERASE · 3**, for example, clears film 3’s recorded gestures and leaves its pattern in place. The same action is available as **Erase loop** in the main controls. Locked films and active takes cannot be erased. The separate Wave motion oscillator has its own switch under Shape.

**SLEW** cycles the selected film’s return time through off, 150, 450, 850, 1500 and 2500 ms. Start at 450 ms, the default. A smooth curve slows into both ends of the return and rotation follows the short arc. The return adds time to each recorded pass. Changing slew also retimes existing loops on that film. With slew off the loop restarts immediately.

## Performance check on SPECTRA

The controller preview has a width limit of 1200 pixels with one film, 1024 with two or three, 864 with four or five and 704 with six to eight. This reduces preview detail under load. The projector uses its own display dimensions. With the same moving stack in both windows, inspect `window.acidTiming` in each Chromium context. Compare two, four and eight films for 15 seconds each. Record the actual canvas dimensions, JS draw rate (fps), changes in the coalesced update count, and the projector’s latest ageMs. The latter measures elapsed time from controller publication through projector draw submission. It excludes touch sampling, GPU completion and display scanout. Use a camera showing both screens to measure visible lag.

## Playing and looping transparencies

Tap **Record** once. Slide a film, twist with two fingers, bend it, or move a Shape slider. Lift your last finger to loop the gesture. Record stays armed until tapped again. Each changed parameter gets its own timing, including a short return to the beginning. A fresh take replaces only the parameters you moved. Record a path, then add a density sweep without losing the path. With Record off, dragging a film shifts its path.

**Pause**, **Resume** and **Erase loop** operate on the selected layer. Lock protects a moving layer without stopping its recorded loops. Copy duplicates the loops with a small positional offset. Wave motion and recorded phase share one control, so enabling either replaces the other. Loops live in memory. Reloading, switching to Liquid Light or replacing the stack discards them.

**Overhead** fills the controller window. The CRT keeps its crop and shows only the rendered films. Each landing on the left cycles through films 1, 3, 5, 7 by stack position. The right cycles through 2, 4, 6, 8. Locked sheets are skipped. With only one film, both halves control it. Keep dragging across the centre without changing films. Tap a dot to select directly or drag it to move its film. Put a second finger on the same half to twist the held sheet. Use opposite halves for independent films. Overhead bypasses Move all, bend and feedback steering. It also disables double-tap deletion.

A lit dot marks the last choice on each side. A red ring means recording and a dashed green ring means looping. **REC** toggles the same recorder as the regular controls. **EXIT** or Escape brings the controls back without stopping playback.

**Layers** selects, locks, copies and removes films. Double-tap the same numbered grip or list entry to remove an unlocked film. A drag or long hold cancels the tap sequence. Clear, Solo and Looks replace the whole stack, including locked layers. **Shape** holds transform and wave controls. **Looks** loads a starting stack. The app suppresses long-press context menus on both instruments.

**Vintage** replaces Island with eight procedural optical films. Try Bubble in Lagoon, Arcade in Blacklight or Tunnel in Harvest. The palette selector colours the whole stack. For a single film, switch Add layer to Solo before tapping a tile. Turn Solo off to stack again. The design draws on compressed bands in 1960s Op Art and saturated psychedelic poster colours. See [The Responsive Eye](https://www.moma.org/documents/moma_catalogue_2808_300190234.pdf) and [Cooper Hewitt](https://www.cooperhewitt.org/2018/10/23/deliberately-disorienting/).

**Liquid Light** uses a 160² simulation by default. The physics solver is unchanged. Cubic texture reconstruction, directional highlights, transmitted shadows and thickness shading simulate glass and dye. The projection crops the centre of the dish to fill the screen. Guides marks the 704 × 432 crop on the controller. The 720p output uses its own aspect ratio. If the Pi struggles, 128² keeps the new renderer. Changing the grid reseeds the dish.

**Bend with touch** changes phase horizontally and wave depth vertically. A second finger switches to a fixed-size twist. Turn Bend off to slide with one finger. Numbered grips still move individual films while bending. Ripples sets wave count or tile scale depending on the film. Wave motion advances the selected sheet's phase until turned off or locked.

**Liquid Light** starts with Bloom at 160². Press to plant six droplets and move to paint a multicoloured trail. Whirl spins clockwise on one side and counterclockwise on the other. The running projector renders oil data directly on its own 704 × 432 canvas. Use one controller and one /?output=1 projector. After updating, restart both windows to load the shared renderer. Check that the CRT fps reading appears, confirm Bloom is moving on Composite-1, then return to Acetate. An Open CRT button means no recent projector acknowledgement.

**Lamp + Feedback** opens the transparency projector controls. The lamp starts at 70% with neutral glass. Pick a gel or tap the colour well. Switch feedback on to transform and return the previous frame. Zoom above 100% expands the echoes. Twist and Colour shift work in either direction. With feedback enabled, drag in the rectangle to place the yellow pivot. Drag the dot directly from the film controls too. Tilt applies an offset and perspective to the previous frame. Recenter clears tilt and centres the pivot. Drag a film grip with another finger. Return to Film controls to keep the effect running while moving films normally.

Clear trails reseeds the feedback from the live pattern. Recenter moves the pivot back to the middle. Lamp and gel changes clear old light. Each window holds its own history, so trails can differ with frame rate. This is simulated camera feedback with no camera access. The existing Acetate projector at `/?output=1` follows Liquid Light automatically. Use one controller in the same Chromium profile and origin. Reload both windows when upgrading. The CRT fps readout counts successful Liquid Light draw calls in the projector window. Check the physical display separately.
The white rectangle marks the live CRT crop at 704 × 432. The tinted area outside it is working space. Every film extends indefinitely, even when zoomed or moved. Start with Sunburst, Lace, Prism and a second offset Sunburst.

- Drag two different numbered side grips at once to move films independently. The grips stay put. The film moves underneath.
- Drag inside the frame to move the selected film. Twist with two fingers around their initial midpoint. Finger spacing never changes the size. Use the size slider for deliberate adjustments.
- Enable **Move all** to transform all unlocked films. Lock the ones you want to hold still. **Frames** hides the grips.
- Liquid Light now carries pigment with oil through pressure changes, uses a dark violet background and keeps thinner oil visible.

Reload both controller and projector after upgrading. Version 0.6 uses a separate transparency sync channel. Keep local Pi edits and launcher settings backed up before switching versions. Hardware touch and performance remain to be tested.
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

## Pi / Codex handoff
- Target: SPECTRA Raspberry Pi 5, labwc Wayland, existing 10-inch touchscreen and
  Composite-1 CRT, plus optional secondary screen. Discover actual output mappings
  with `wlr-randr`; do not alter desktop, touch or video configuration without checking.
- Start the HTTP server bound to localhost; open Chromium via its existing desktop
  session. Confirm GPU acceleration with chrome://gpu and test actual renderer.
- Use the existing touchscreen mapping; do not assume multi-touch is supported.
  Test two independent contacts at once and fixed-size rotation on the same film.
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
transformed continuous films. Pointer events track touch IDs; same-sheet twists
use the initial midpoint as a fixed pivot. Different sheets have independent
contact groups. BroadcastChannel transmits state to the clean projector window;
rendering occurs independently on each canvas and runs continuously while feedback is active.
Loops and layouts are held in the active controller page only. Performance and physical touch behavior
must be validated on hardware. High-contrast optical patterns can be uncomfortable:
stop if they cause discomfort, and avoid rapid modulation of the blackout control.

## Development checks
- Run `node test_motion.cjs` for the deterministic recording, playback, cross-centre and pile-selection tests.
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
acetate and liquid projection are separate. Use the navigation
button. Camera input and mixing the liquid/acetate instruments are intentionally
deferred until the new engine feels right.

### SPECTRA's three displays
- 10-inch: full Liquid Light touchscreen control surface.
- CRT / Composite-1: select Liquid Light on the controller. Use **CRT 704 × 432** only if the launcher has no projector window open. Fixed backing render of 704 × 432.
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

