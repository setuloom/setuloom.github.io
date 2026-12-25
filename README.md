# Sutradhar

A curriculum loom for teachers. Plain HTML, CSS and JavaScript: no build step, no server, no AI service.

- `index.html`, `app.js`: the page
- `cloth.js`: the woven hero (WebGL), coloured by the engine's own output
- `engine.js`: memory model, planner, diagnosis, card codes and card reader. Runs in the browser and in Node
- `upload.js`: reads holiday lists and timetables from Excel, Word, PDF, CSV and .ics
- `marks.js`: the paper checker. One layout drives both the printed answer sheet and the reader
- `pdf.min.js`, `pdf.worker.min.js`: Mozilla's PDF.js 3.11.174, Apache 2.0 (see `PDFJS-LICENSE.txt`)
- `lib/*.txt`: the CBSE, IB and US libraries, one line per chapter. Run `node build-library.js` after editing
- `library.js`, `library-graph.js`: the built library, and the graph that joins the classes
- `data.js`: CBSE Class 12 Physics (periods and marks by unit) with this project's own needs-links and questions
- `setu.js`, `setu-ui.js`: Setu, the path back for children who missed school; `node setu-test.js` reruns its simulation
- `sw.js`: keeps the site working without internet after one visit
- `stress.js`: run `node stress.js` to regenerate every figure in the Stress tests section into `results.js`

To host on GitHub Pages, put these files at the root of a repository and turn on Pages for the main branch.
Fonts: Rozha One and Mukta, SIL Open Font Licence (see `fonts/`).
