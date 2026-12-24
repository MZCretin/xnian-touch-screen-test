# Touch Screen Test

Draw on a 15 or 60-zone grid to check for touchscreen dead zones. See coverage, revisit missed areas and test how many fingers your screen tracks at once.

**[Try the live online demo](https://xnian.app/tests/touch-screen-test/?utm_source=github&utm_medium=referral&utm_campaign=touch_screen_test)**

## Run locally

Download this repository, extract it, and serve its directory with Python 3.

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. Keep all repository files together. The application is ready to use without a build step. A current browser is required. Camera and microphone tools require browser permission and a secure origin such as localhost or HTTPS. Video features depend on browser codec support and available memory.

## Source

- index.html contains the English interface.
- app.js contains the readable application logic and bundled dependencies.
- styles.css contains the responsive styling.

## Privacy

Files are processed on your device. The standalone tool contains no analytics or upload endpoint. Demo links open XNian Studio with GitHub referral parameters.

## How to test a touch screen for dead zones

1. **Choose a grid.** Start with 5 × 3 for a quick sweep. Switch to 10 × 6 to check smaller areas. Trace slow lines across the board, including the edges and corners.
2. **Use two or more fingers.** Every finger draws its own colour and gets a number. Touches now shows the current count, and Most at once keeps the highest count since the last clear.
3. **Open the coverage report.** Tap the gaps shown on the map. Full coverage means each cell received input at least once. Clear the board before testing a new orientation or input device.

## Frequently asked questions

### How many touch points should my screen support?

Compare the peak count with the touch points reported by your browser. Try holding two fingers down, then add one at a time. Browser limits and system gestures can affect the result.

### Does an unmarked zone mean my touchscreen is broken?

An unmarked zone has no recorded input yet. Slow down and tap it directly. Fast swipes can skip samples, and system gestures can intercept touches at the edges. Rotate your phone and repeat in another app before drawing conclusions.

### Does the test work with a mouse or a stylus?

Yes. A mouse draws a single line and counts as one touch, and a stylus is reported separately. Multi-touch counts only come from fingers or styluses that the screen can tell apart.

### Why does the page say that no touch points are reported?

The browser did not find a touch device. On a desktop computer without a touch screen that is expected, and you can still draw with the mouse. On a phone or tablet it usually means the browser does not pass touch information to web pages.

### Does the test leave anything on my device?

No. The lines exist only on this page and disappear when you leave. Nothing is uploaded or saved.

## License

MIT © 2026 MZCretin. See [LICENSE](LICENSE).
