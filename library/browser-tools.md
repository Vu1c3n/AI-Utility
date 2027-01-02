<!-- Built by tools/build_library.py. Edit repos/, prompts/ or skills/, not this file. -->

[Back to the start](../README.md)

# Browser tools

Pieces for one-file HTML tools, and for changing old projects. 35 tools. [What the license labels mean](../README.md#what-the-license-labels-mean)

**Jump to:** [Video, sound, pictures](#video-sound-pictures), [Files and data](#files-and-data), [Page parts](#page-parts), [Tools to learn from](#tools-to-learn-from), [Changing an old project](#changing-an-old-project)

Pieces for tools that run in a browser, and for changing old projects. None was installed or run here.


## Video, sound, pictures

- **[ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm)** by ffmpegwasm<br>FFmpeg inside a page, about 31 MB.<br>Good for: opening videos the browser refuses.<br>**Check first:** MIT wrapper, the FFmpeg inside is GPL

- **[mediabunny](https://github.com/Vanilagy/mediabunny)** by Vanilagy<br>Reads, cuts and converts video with the browser's own decoders, much smaller.<br>Good for: first choice before FFmpeg.<br>**Share-alike** (MPL)

- **[tesseract.js](https://github.com/naptha/tesseract.js)** by naptha<br>Reads text in pictures.<br>Good for: captions, signs, screenshots.<br>**Open** (Apache)

- **[transformers.js](https://github.com/huggingface/transformers.js)** by huggingface<br>Small AI models in the page.<br>Good for: describing or matching pictures offline. Each model has its own license.<br>**Open** (Apache)

- **[imagededup](https://github.com/idealo/imagededup)** by idealo<br>Finds the same picture after resizing or cropping (Python).<br>Good for: matching frames, cleaning folders.<br>**Open** (Apache)

- **[squoosh](https://github.com/GoogleChromeLabs/squoosh)** by GoogleChromeLabs<br>Shrinks pictures in the page. Last changed August 2024.<br>Good for: example to learn from.<br>**Open** (Apache)


## Files and data

- **[browser-fs-access](https://github.com/GoogleChromeLabs/browser-fs-access)** by GoogleChromeLabs<br>Open and save real files, with a fallback.<br>Good for: editors.<br>**Open** (Apache)

- **[fflate](https://github.com/101arrowz/fflate)** by 101arrowz<br>Zip and unzip, very small.<br>Good for: saving many results at once.<br>**Open** (MIT)

- **[pdf.js](https://github.com/mozilla/pdf.js)** by mozilla<br>Shows and reads PDFs.<br>Good for: getting text out.<br>**Open** (Apache)

- **[pdf-lib](https://github.com/Hopding/pdf-lib)** by Hopding<br>Makes and edits PDFs. Last changed 2021.<br>Good for: joining, filling forms.<br>**Open** (MIT)

- **[PapaParse](https://github.com/mholt/PapaParse)** by mholt<br>Reads and writes CSV, large ones too.<br>Good for: spreadsheets.<br>**Open** (MIT)

- **[idb-keyval](https://github.com/jakearchibald/idb-keyval)** by jakearchibald<br>Saves big things in the browser in one line.<br>Good for: files and settings, not secrets.<br>**Open** (Apache)

- **[Dexie.js](https://github.com/dexie/Dexie.js)** by dexie<br>Small database in the browser.<br>Good for: many records to search.<br>**Open** (Apache)

- **[pyodide](https://github.com/pyodide/pyodide)** by pyodide<br>Python inside a page.<br>Good for: using a Python library in an HTML tool.<br>**Share-alike** (MPL)


## Page parts

- **[minisearch](https://github.com/lucaong/minisearch)** by lucaong<br>Search box over your own data.<br>Good for: lists, notes.<br>**Open** (MIT)

- **[Sortable](https://github.com/SortableJS/Sortable)** by SortableJS<br>Drag to reorder.<br>Good for: lists and boards.<br>**Open** (MIT)

- **[dev](https://github.com/codemirror/dev)** by codemirror<br>Text editor with colors.<br>Good for: code and prompt boxes.<br>**Open** (MIT)

- **[marked](https://github.com/markedjs/marked)** by markedjs<br>Markdown to HTML. Clean the result with DOMPurify.<br>Good for: notes, previews.<br>**Open** (MIT)

- **[DOMPurify](https://github.com/cure53/DOMPurify)** by cure53<br>Removes dangerous HTML.<br>Good for: showing anything from outside.<br>**Share-alike** (MPL or Apache)

- **[comlink](https://github.com/GoogleChromeLabs/comlink)** by GoogleChromeLabs<br>Talks to workers like normal functions.<br>Good for: background work.<br>**Open** (Apache)

- **[preact](https://github.com/preactjs/preact)** by preactjs<br>Very small React.<br>Good for: tools with many changing parts.<br>**Open** (MIT)

- **[esbuild](https://github.com/evanw/esbuild)** by evanw<br>Joins code into one file fast.<br>Good for: building one-file tools.<br>**Open** (MIT)

- **[wxt](https://github.com/wxt-dev/wxt)** by wxt-dev<br>Browser extensions for Chrome, Edge and Firefox.<br>Good for: right-click and page tools.<br>**Open** (MIT)

- **[SingleFile](https://github.com/gildas-lormeau/SingleFile)** by gildas-lormeau<br>Saves a whole page as one HTML file.<br>Good for: keeping references, before and after.<br>**Share-alike** (AGPL)


## Tools to learn from

- **[tools](https://github.com/simonw/tools)** by simonw<br>Over 150 one-file tools with the prompts that made them.<br>Good for: copying a shape that works.<br>**Open** (Apache)

- **[CyberChef](https://github.com/gchq/CyberChef)** by gchq<br>Hundreds of small conversions chained together.<br>Good for: how to combine steps.<br>**Open** (Apache)

- **[omni-tools](https://github.com/iib0011/omni-tools)** by iib0011<br>Everyday file and text tools.<br>Good for: layout of many tools in one.<br>**Open** (MIT)

- **[it-tools](https://github.com/CorentinTh/it-tools)** by CorentinTh<br>Developer tools on one site.<br>Good for: same.<br>**Share-alike** (GPL)


## Changing an old project

- **[skills](https://github.com/wondelai/skills)** by wondelai<br>Skills from well-known books, one on old code without tests.<br>Good for: large revisions.<br>**Open** (MIT)

- **[ApprovalTests.Python](https://github.com/approvals/ApprovalTests.Python)** by approvals<br>Saves today's output and warns when it changes.<br>Good for: safety net before a change.<br>**Open** (Apache)

- **[difftastic](https://github.com/Wilfred/difftastic)** by Wilfred<br>Compares code by meaning, not lines.<br>Good for: seeing what really changed.<br>**Open** (MIT)

- **[pixelmatch](https://github.com/mapbox/pixelmatch)** by mapbox<br>Compares two pictures.<br>Good for: proving the look did not change.<br>**Open** (ISC)

- **[knip](https://github.com/webpro-nl/knip)** by webpro-nl<br>Finds unused files, code and packages.<br>Good for: after removing a feature.<br>**Open** (ISC)

- **[jscpd](https://github.com/kucherenko/jscpd)** by kucherenko<br>Finds copied code.<br>Good for: the same bug in several places.<br>**Open** (MIT)

- **[axe-core](https://github.com/dequelabs/axe-core)** by dequelabs<br>Finds pages people cannot use by keyboard or screen reader.<br>Good for: after a restyle.<br>**Share-alike** (MPL)
