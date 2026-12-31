# STUFF

Robe, cose, strumenti: [bradwave.github.io/stuff](https://bradwave.github.io/stuff/).

Plain HTML, CSS and JavaScript, nothing to build: open it with any local server.

| Folder | What is in it |
| --- | --- |
| `shared/` | the look (`style.css`, `page.css`), theme, icons and top strip (`ui.js`), sliders, plots and clock of the simulations (`sim.js`), phones, fingers, large plots, full screen and loading (`view.js`, `view.css`: the same files are in fourier-tools, motus and drawingfourier) |
| `docs/` | one page for each thing |

In `docs/`:

- **Simulations.** `lattice.js` runs both lattice models, and `lattice-map.js` measures their phase diagram in the background; `particles.js` is the Lennard-Jones fluid; `water.js` is molecular dynamics in 2 or 3 dimensions; `tube.js` is sound in a tube.
- **Questions.** `domande.js` draws them; each `domande-*.html` holds only its questions. They will move to matephis.
- **Tests.** `test-fisica.js` with the questions in `test-fisica-*.html`.
- **Tools.** Dice, symbols, class marks. The marks stay on the device; until there are some, `voti-classe.html` shows an invented class (`loadDemo()`), which is never saved and goes away with the first real CSV.
