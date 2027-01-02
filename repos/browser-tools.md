# browser-tools: owner/repo | what; use | license
Pieces for tools that run in a browser, and for changing old projects. None was installed or run here.

## Video, sound, pictures
ffmpegwasm/ffmpeg.wasm | FFmpeg inside a page, about 31 MB; Opening videos the browser refuses | !MIT wrapper, the FFmpeg inside is GPL
Vanilagy/mediabunny | Reads, cuts and converts video with the browser's own decoders, much smaller; First choice before FFmpeg | MPL
naptha/tesseract.js | Reads text in pictures; Captions, signs, screenshots | Apache
huggingface/transformers.js | Small AI models in the page; Describing or matching pictures offline. Each model has its own license | Apache
idealo/imagededup | Finds the same picture after resizing or cropping (Python); Matching frames, cleaning folders | Apache
GoogleChromeLabs/squoosh | Shrinks pictures in the page. Last changed August 2024; Example to learn from | Apache

## Files and data
GoogleChromeLabs/browser-fs-access | Open and save real files, with a fallback; Editors | Apache
101arrowz/fflate | Zip and unzip, very small; Saving many results at once | MIT
mozilla/pdf.js | Shows and reads PDFs; Getting text out | Apache
Hopding/pdf-lib | Makes and edits PDFs. Last changed 2021; Joining, filling forms | MIT
mholt/PapaParse | Reads and writes CSV, large ones too; Spreadsheets | MIT
jakearchibald/idb-keyval | Saves big things in the browser in one line; Files and settings, not secrets | Apache
dexie/Dexie.js | Small database in the browser; Many records to search | Apache
pyodide/pyodide | Python inside a page; Using a Python library in an HTML tool | MPL

## Page parts
lucaong/minisearch | Search box over your own data; Lists, notes | MIT
SortableJS/Sortable | Drag to reorder; Lists and boards | MIT
codemirror/dev | Text editor with colors; Code and prompt boxes | MIT
markedjs/marked | Markdown to HTML. Clean the result with DOMPurify; Notes, previews | MIT
cure53/DOMPurify | Removes dangerous HTML; Showing anything from outside | MPL or Apache
GoogleChromeLabs/comlink | Talks to workers like normal functions; Background work | Apache
preactjs/preact | Very small React; Tools with many changing parts | MIT
evanw/esbuild | Joins code into one file fast; Building one-file tools | MIT
wxt-dev/wxt | Browser extensions for Chrome, Edge and Firefox; Right-click and page tools | MIT
gildas-lormeau/SingleFile | Saves a whole page as one HTML file; Keeping references, before and after | AGPL

## Tools to learn from
simonw/tools | Over 150 one-file tools with the prompts that made them; Copying a shape that works | Apache
gchq/CyberChef | Hundreds of small conversions chained together; How to combine steps | Apache
iib0011/omni-tools | Everyday file and text tools; Layout of many tools in one | MIT
CorentinTh/it-tools | Developer tools on one site; Same | GPL

## Changing an old project
wondelai/skills | Skills from well-known books, one on old code without tests; Large revisions | MIT
approvals/ApprovalTests.Python | Saves today's output and warns when it changes; Safety net before a change | Apache
Wilfred/difftastic | Compares code by meaning, not lines; Seeing what really changed | MIT
mapbox/pixelmatch | Compares two pictures; Proving the look did not change | ISC
webpro-nl/knip | Finds unused files, code and packages; After removing a feature | ISC
kucherenko/jscpd | Finds copied code; The same bug in several places | MIT
dequelabs/axe-core | Finds pages people cannot use by keyboard or screen reader; After a restyle | MPL
