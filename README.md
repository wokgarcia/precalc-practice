# Precalc Practice

A free practice problem generator for AP Precalculus, built from my own class notes.

**Use it:** https://wokgarcia.github.io/precalc-practice/

- Pick a unit, topic and difficulty, then get a new problem with different numbers every time.
- **Show solution** gives step-by-step work using the methods from class.
- Mark each problem **Got it** or **Missed it** to track a score for each topic. Scores stay in your browser.

Plain HTML, CSS and JavaScript, with [KaTeX](https://katex.org) for the math. Nothing to install.

## Tests

- In a browser: open `tests/index.html`
- In Terminal on a Mac: `bash tests/run-tests.sh`

Each topic lives in `topics/`, with its own answer checker in `tests/checks/`. `js/config.js` lists every unit and topic, and `notes-log.json` records which class notes each topic came from.
