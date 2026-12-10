# Homework Helper

Step-by-step interactive homework practice for a young kid, one question at a time, with hints instead of answers.

- Open the site on a phone and tap a lesson.
- To add it to the home screen: in Safari tap Share → **Add to Home Screen**; in Chrome tap ⋮ → **Add to Home screen**.
- Progress is saved on each device.

## Run it on a computer

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly won't work: lessons load over HTTP.

## Adding homework

Bring photos of the homework to a Claude session with this repo attached. See `CLAUDE.md` for the lesson format and teaching rules. Check all lessons with `node tests/check.js`.
