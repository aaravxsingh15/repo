# Pravaah: in-car infotainment concept for Mahindra

An interactive concept UI for an in-car infotainment system. It is designed for a wide (8:3) in-dash touchscreen and built with plain HTML, CSS and JavaScript. There are no dependencies and no build step.

> This is a design concept and demo, not an official Mahindra product. The name "Pravaah" (flow) and all visuals are original placeholders.

![Home](assets/home.png)

## Run it
Open `index.html` in a browser, or serve the folder:
```bash
npx serve .
```
The screen scales to fit any window. Press **V** to open the voice assistant.

## Features
| Area | What it does |
|---|---|
| **Home** | Live map with route, now-playing card, tyre pressures, weather |
| **Navigation** | Searchable destinations (Lucknow), animated route and car, ETA countdown, next-turn card |
| **Media** | Bluetooth, FM and podcast sources, play/pause/next/shuffle, progress, live audio visualiser |
| **Phone** | Recent calls, dialpad, in-call overlay that pauses media automatically |
| **Vehicle** | Top-view car with tyre-pressure warning; drive modes (Eco / City / Sport / Terrain 4WD); ADAS toggles; trip stats |
| **Climate dock** | Dual-zone temperature, fan speed, A/C, ventilated seats, always on screen |
| **Settings** | Dark/light theme, five accent colours, English / हिंदी, brightness |
| **Voice assistant** | Web Speech API where the browser supports it, plus typed commands: "navigate to Hazratganj", "temperature 20", "sport mode", "call Mom", "play next song", "switch to Hindi", "tyre pressure" |
| **Driving sim** | Speed, range and ETA update while a route is active; speed depends on the drive mode |

## Screens
| | |
|---|---|
| ![Nav](assets/nav.png) | ![Media](assets/media.png) |
| ![Vehicle](assets/vehicle.png) | ![Light + Hindi](assets/home-light-hi.png) |

## Files
- `index.html`: layout and screens
- `styles.css`: design tokens (dark/light, accent) and components
- `app.js`: app switching, map, media, phone, climate, vehicle, settings, voice command parser
