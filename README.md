# Pong Game

A browser-based Pong game built with HTML, CSS, and JavaScript. Play against a computer-controlled opponent.

## Features

- Player paddle controlled with **W / S** or **Arrow Up / Arrow Down**.
- AI opponent that tracks the ball with a limited reaction speed.
- Ball and paddle collision physics with angle-based rebounds.
- First to **5 points** wins the match.
- Pause and resume with **Space**.
- Restart button to reset the score.
- Touch controls on mobile devices.
- Original synthesized arcade background music (toggle on/off).
- Sound effects for paddle hits, wall bounces, and scoring (toggle on/off).
- Responsive layout for desktop and mobile screens.

## Run locally

No build tools or dependencies are required.

1. Clone or download this repository.
2. Open `index.html` in a modern web browser.
3. Select **Start game**. The browser enables audio after your first interaction.

## Project structure

```text
pong-game/
├── index.html   # Game page and interface
├── style.css    # Layout and visual styling
├── script.js    # Game loop, controls, scoring, audio, and AI
└── README.md    # Project documentation
```

## Controls

| Action | Control |
|---|---|
| Move paddle up | W or Arrow Up |
| Move paddle down | S or Arrow Down |
| Pause / resume | Space |
| Restart match | Restart button |
| Mobile movement | Drag on the court |
| Background music | Music button |
| Sound effects | Sound button |

## Audio

The background loop and sound effects are generated in the browser with the Web Audio API. No external music files or copyrighted tracks are used. Use the **Music** and **Sound** buttons to control them independently. Audio starts after the first user interaction because browsers block autoplay by default.

## Demo

Watch the gameplay demo:

https://github.com/user-attachments/assets/bdf4c827-92ba-4a9b-a1a5-86dae5468e88

## Technologies

- HTML5
- CSS3
- JavaScript
- HTML Canvas API
- Web Audio API
