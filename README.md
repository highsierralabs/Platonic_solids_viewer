# Platonic Solids Viewer

**[Open the app](https://highsierralabs.github.io/Platonic_solids_viewer/)** - it runs in your browser, with nothing to install.

The five Platonic solids as infinity-mirror LED lamps, like the mirror cubes sold as "LED
hypercubes": a dark frame, LEDs along the inside of every edge, and faces of one-way mirror
glass, so the lights repeat into what looks like endless depth. Every reflection is worked
out live, for every pixel, from the solid's own mirrors, so each solid has its own lattice,
and you can fly inside it.

[![The dodecahedron in the dark studio](docs/screenshots/dodecahedron-studio.jpg)](https://highsierralabs.github.io/Platonic_solids_viewer/)

| | |
|---|---|
| ![A cube in rainbow dots](docs/screenshots/cube-dots-rainbow.jpg) | ![An icosahedron in outer space, Ember palette](docs/screenshots/icosahedron-space-ember.jpg) |
| ![An octahedron in the Ice palette](docs/screenshots/octahedron-ice.jpg) | ![A tetrahedron in the Gold palette](docs/screenshots/tetrahedron-gold.jpg) |
| ![Inside the cube](docs/screenshots/inside-cube.jpg) | ![Inside the dodecahedron](docs/screenshots/inside-dodecahedron.jpg) |

## What it does

- **Five lamps:** tetrahedron, cube, octahedron, dodecahedron and icosahedron.
- **Two LED styles:** discrete dots or diffused strips, with 4 to 40 LEDs an edge.
- **Nine animated presets and eight palettes**, with hue, speed, brightness and reflection
  depth to set.
- **Three settings:** a dark studio with a stand and a glossy table, a black void, and outer
  space with stars and a nebula.
- **Go inside:** pass through the glass and look around the mirror room from within.
- **Auto-rotate:** switch it on to let the lamp turn slowly by itself, at the speed and in
  the direction you choose.
- **Sound mode:** the LEDs follow your microphone.
- **A display piece:** full screen, controls that hide completely, and an auto show that
  changes the lamp by itself.
- **Keep it:** save the picture as a PNG, or copy a link that holds the exact look.
- **One file:** the whole viewer is a single 104 kB HTML file with no library. It works
  offline: save the page and open it from disk.

## How to use it

![The dodecahedron in outer space, changing through the Synthwave, Rainbow, Ice and Ember palettes](docs/screenshots/dodecahedron-palettes.gif)

*The dodecahedron in outer space with the controls hidden, moving through the Synthwave,
Rainbow, Ice and Ember palettes.*

**Look around**

| Do this | To |
|---|---|
| Drag (mouse, or one finger) | Turn the lamp. Inside it, look around |
| Scroll, or pinch with two fingers | Zoom. Keep zooming in to pass through the glass; zoom out to come back |
| Arrow keys, `+` and `-` | Turn and zoom in small steps |
| Double-click or double-tap | Bring hidden controls back |

**Change the lamp** with the Controls panel, or from the keyboard:

| Key | What it does |
|---|---|
| `1` to `5` | Tetrahedron, Cube, Octahedron, Dodecahedron, Icosahedron |
| `P`, `Shift+P` | Next preset, the one before |
| `L` | Dots or strips |
| `B`, `Shift+B` | Next setting (studio, void, space), the one before |
| `I` | Go inside, or come out |
| `R` | Auto-rotate on or off (off at first; its speed and direction are in the panel) |
| `A` | Auto show on or off |
| `M` | Sound mode (the microphone) on or off |
| `F` | Full screen |
| `H` | Hide the controls, or bring them back (`Esc` also brings them back) |
| `S` | Save the picture as a PNG |
| `C` | Copy a link to this look |
| `?` | Show the keys on the page |

Palettes, hue, speed, brightness, reflection depth and the LED count are in the Controls
panel. On a phone the panel is a sheet at the bottom of the screen.

![The controls panel](docs/screenshots/controls.jpg)

**As a display piece:** choose a look, press `R` to let it turn slowly, `A` for the auto show
if you want it to change by itself, `F` for full screen and `H` to hide the controls. A double-click or `H` brings
them back.

## Sharing a look

The page address always holds the current look: the solid, the LEDs, the setting and the
viewpoint. Copy it (the Copy link button, or `C`) and whoever opens it sees the same lamp,
for example
[an icosahedron in Ember dots in outer space](https://highsierralabs.github.io/Platonic_solids_viewer/#s=icosa&l=dots&c=ember&e=space).

## Sound mode and your microphone

Sound mode asks the browser for the microphone and makes the LEDs follow what it hears. The
sound goes to an analyser inside the page and nowhere else: it is not played, recorded,
stored or sent, and the page makes no network request at all. Refuse, and the presets simply
carry on. A link never switches the microphone on.

## Good to know

- It needs WebGL2, which every current browser has. Without it the page says so.
- The first picture takes a second or two while the page prepares its shaders.
- It was built and checked on a desktop with a discrete GPU in Chromium, Firefox and
  WebKit. It has not yet been verified on a real phone or tablet, with real sound in a room,
  or in Safari on Apple hardware.
- A link holds the look and the viewpoint, not the instant of an animation.
- Every known limit is listed in [docs/BUILD.md](docs/BUILD.md#known-limits).

## Under the hood

Plain JavaScript and GLSL on raw WebGL2, with Web Audio for the microphone. A ray is followed
for every pixel through its reflections in the solid's faces, up to 48 bounces deep, and the
LEDs are lights inside that mirror room. The stack, the build commands, what was checked and
by whom, and the design are in [docs/BUILD.md](docs/BUILD.md),
[architecture.md](architecture.md) and the [run log](docs/RUN_LOG.md).

## License

[MIT](LICENSE). Third-party notices for the two development tools are in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md); nothing from a third party ships in the app.
