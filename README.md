# Ghost Light

A 3D theatre lighting demo that runs as a coach or as an exam. The player lights the Ghost's entrance in *Hamlet* 1.1 with three lamps, to four notes from a director, then sees the cue from other seats in the house.

**Live:** https://josebowen.github.io/GhostLight/

Built with AI (Claude Opus 5.6, Anthropic) for José Antonio Bowen, [weteachwithai.com](https://weteachwithai.com/vibe-coding/), as a workshop demo.

- **Coach:** an opening guess, two portraits to match with a lamp, a cue to design, a prediction, the run, a color question and a debrief. Hints only on request.
- **Exam:** a version from a five-character code, a clock, one attempt, four parts, 20 points, and an instructor's report with photographs of the student's cue and three oral questions.

**Not a secure exam.** The model and the scoring run in the browser.

## What is real, computed and simplified
See `data/sources-verified.md` and the About panel. The cutoffs for each note were chosen for this demo. No lighting designer has reviewed them.

## How it is made
No 3D models, images or recordings were downloaded. The figures are signed distance fields in `tools/sculpt.c`, meshed and packed by `tools/pack.mjs` into `src/figures.js`. The haze is ray-marched through each lamp's shadow map in `src/post.js`. The page makes no outside requests.

- `src/model.js`: stage geometry, light model, notes, versions, scoring keys. `src/scene.js`: theatre, set, lamps, cameras. `src/main.js`: screens. `src/content.js`: teaching text.
- Build: `npm install && node build.mjs`
- Tests: `node test/model.test.mjs 300`, then `node test/play.mjs 1600 900 desk` (needs Chrome)
- Re-sculpt: `gcc -O3 -march=native -ffast-math -fopenmp tools/sculpt.c -lm -o /tmp/sculpt && /tmp/sculpt /tmp/sc && node tools/pack.mjs /tmp/sc`

Typefaces: Archivo and IM Fell English, SIL Open Font License.
