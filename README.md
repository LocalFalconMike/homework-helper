# Homework Helper

Step-by-step interactive homework practice for a young kid, one question at a time, with hints instead of answers.

- Open the site on a phone and tap a lesson.
- To add it to the home screen: in Safari tap Share → **Add to Home Screen**; in Chrome tap ⋮ → **Add to Home screen**.
- Progress is saved on each device.
- **Daily practice** (the green card): about 10 minutes, new questions every time, help that fades as she improves.
- **Check-up 🌱 / Test mode ⏱** (inside the practice card): like a test at home, with no hints. Test mode adds a clock. Comparing these with real test scores shows whether trouble comes from the material or from test pressure.
- **For grown-ups 📊**: first-try scores, skill levels, the exact mix-ups, a form to type in real test scores, and every saved record. Records can be downloaded as JSON or CSV, or auto-saved to a private GitHub repo.

## Run it on a computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly won't work: lessons load over HTTP.

## Adding homework

Bring photos of the homework to a Claude session with this repo attached. See `CLAUDE.md` for the lesson format and teaching rules. Check everything with `node tests/check.js`, `node tests/practice.js` and `node tests/duplicates.js`.
