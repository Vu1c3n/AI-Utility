<!-- Built by tools/build_library.py. Edit repos/, prompts/ or skills/, not this file. -->

[Back to the start](../README.md)

# Search

Helping AI find, read and check things online. 42 tools. [What the license labels mean](../README.md#what-the-license-labels-mean)

**Jump to:** [Search the web without a key](#search-the-web-without-a-key), [Search services that need a key](#search-services-that-need-a-key), [Read pages and files](#read-pages-and-files), [Use a real browser](#use-a-real-browser), [Search code and documentation](#search-code-and-documentation), [Find assets with their license](#find-assets-with-their-license), [Research helpers](#research-helpers), [Lists worth searching](#lists-worth-searching)


## Search the web without a key

- **[search-mcp](https://github.com/parallel-web/search-mcp)** by parallel-web<br>Free hosted search and page reading at search.parallel.ai/mcp, no account, rate limited.<br>Good for: first choice for agents.<br>**Open** (MIT)

- **[exa-mcp-server](https://github.com/exa-labs/exa-mcp-server)** by exa-labs<br>Hosted search at mcp.exa.ai/mcp, free at low volume, a key raises limits.<br>Good for: finding things by meaning.<br>**Open** (MIT)

- **[duckduckgo-mcp-server](https://github.com/nickclyde/duckduckgo-mcp-server)** by nickclyde<br>DuckDuckGo search and page reading on your computer.<br>Good for: backup search.<br>**Open** (MIT)

- **[free-search-mcp](https://github.com/sweetcornna/free-search-mcp)** by sweetcornna<br>Local search over several engines plus papers, news and docs. Young project.<br>Good for: backup search, scholarly sources.<br>**Open** (MIT)

- **[searxng](https://github.com/searxng/searxng)** by searxng<br>Your own private search engine that combines many others.<br>Good for: unlimited personal search.<br>**Share-alike** (AGPL)

- **[ddgs](https://github.com/deedy5/ddgs)** by deedy5<br>Python search across several engines.<br>Good for: search inside scripts.<br>**Open** (MIT)


## Search services that need a key

- **[brave-search-mcp-server](https://github.com/brave/brave-search-mcp-server)** by brave<br>Web, news, image and video search.<br>Good for: an independent index.<br>**Open** (MIT)

- **[tavily-mcp](https://github.com/tavily-ai/tavily-mcp)** by tavily-ai<br>Search, extract and crawl.<br>Good for: agents that need page text.<br>**Open** (MIT)

- **[firecrawl](https://github.com/firecrawl/firecrawl)** by firecrawl<br>Search, crawl and page to Markdown, hosted or self-run.<br>Good for: whole documentation sites.<br>**Share-alike** (AGPL)


## Read pages and files

- **[reader](https://github.com/jina-ai/reader)** by jina-ai<br>Put r.jina.ai/ before an address to get clean text.<br>Good for: quick page reading with few tokens.<br>**Open** (Apache)

- **[crawl4ai](https://github.com/unclecode/crawl4ai)** by unclecode<br>Crawls sites into Markdown on your computer.<br>Good for: many pages at once.<br>**Open** (Apache)

- **[trafilatura](https://github.com/adbar/trafilatura)** by adbar<br>Pulls the main text and date out of a page.<br>Good for: articles without menus and ads.<br>**Open** (Apache)

- **[markitdown](https://github.com/microsoft/markitdown)** by microsoft<br>Turns PDF, Word, slides and audio into Markdown.<br>Good for: feeding files to AI.<br>**Open** (MIT)

- **[docling](https://github.com/docling-project/docling)** by docling-project<br>Reads complex PDFs, tables and formulas.<br>Good for: textbooks and papers.<br>**Open** (MIT)


## Use a real browser

- **[playwright-mcp](https://github.com/microsoft/playwright-mcp)** by microsoft<br>Lets an agent click and read pages as structured text.<br>Good for: pages that need JavaScript.<br>**Open** (Apache)

- **[agent-browser](https://github.com/vercel-labs/agent-browser)** by vercel-labs<br>Browser command line with short page snapshots.<br>Good for: browsing with fewer tokens.<br>**Open** (Apache)

- **[chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)** by ChromeDevTools<br>Gives an agent Chrome's developer tools.<br>Good for: debugging web games, speed checks.<br>**Open** (Apache)

- **[browser-use](https://github.com/browser-use/browser-use)** by browser-use<br>Agent that completes tasks on websites.<br>Good for: long multi-step web tasks.<br>**Open** (MIT)


## Search code and documentation

- **[context7](https://github.com/upstash/context7)** by upstash<br>Current documentation for code libraries.<br>Good for: stopping invented functions.<br>**Open** (MIT)

- **[github-mcp-server](https://github.com/github/github-mcp-server)** by github<br>Official GitHub search, files and issues.<br>Good for: finding and checking repos.<br>**Open** (MIT)

- **[git-mcp](https://github.com/idosal/git-mcp)** by idosal<br>Change github.com to gitmcp.io to make any public repo readable by AI.<br>Good for: asking about one repo.<br>**Open** (Apache)

- **[repomix](https://github.com/yamadashy/repomix)** by yamadashy<br>Packs a repo into one AI-friendly file.<br>Good for: giving a chatbot your whole project.<br>**Open** (MIT)

- **[ast-grep](https://github.com/ast-grep/ast-grep)** by ast-grep<br>Finds code by structure, not only text.<br>Good for: safe large edits.<br>**Open** (MIT)

- **[ripgrep](https://github.com/BurntSushi/ripgrep)** by BurntSushi<br>Very fast text search.<br>Good for: searching downloaded lists and repos.<br>**Open** (MIT or Unlicense)

- **[qmd](https://github.com/tobi/qmd)** by tobi<br>Searches your own notes and Markdown on your computer.<br>Good for: finding old notes, style guides.<br>**Open** (MIT)


## Find assets with their license

- **[3d-asset-server](https://github.com/arielshad/3d-asset-server)** by arielshad<br>Searches about 29 asset sites at once and downloads with license details.<br>Good for: 3D models, textures, HDRIs.<br>**Open** (Apache)

- **[threenative-asset-mcp](https://github.com/threenativehq/threenative-asset-mcp)** by threenativehq<br>Finds models, textures, animation and audio, converts packs you own to GLB.<br>Good for: game assets by asking.<br>**Open** (MIT)

- **[ASSETMCP](https://github.com/evonar543/ASSETMCP)** by evonar543<br>Searches Kenney, OpenGameArt, Quaternius and more, keeps a credits file.<br>Good for: tracking asset licenses.<br>**Open** (MIT)

- **[soundfetch](https://github.com/losera/soundfetch)** by losera<br>Searches Openverse, Internet Archive and Freesound by license. Freesound needs a key.<br>Good for: sound effects.<br>**Open** (MIT)

- **[openverse](https://github.com/WordPress/openverse)** by WordPress<br>Open search engine for freely licensed images and audio.<br>Good for: pictures for essays and thumbnails.<br>**Open** (MIT)


## Research helpers

- **[deep-research-skill](https://github.com/Davidtar12/deep-research-skill)** by Davidtar12<br>Reopens each source and checks the quote is really there.<br>Good for: video essays and school research.<br>**Open** (MIT)

- **[gpt-researcher](https://github.com/assafelovic/gpt-researcher)** by assafelovic<br>Agent that searches and writes a cited report.<br>Good for: broad first look at a topic.<br>**Open** (Apache)

- **[arxiv-mcp-server](https://github.com/blazickjp/arxiv-mcp-server)** by blazickjp<br>Finds and reads arXiv papers.<br>Good for: graphics and AI research.<br>**Open** (Apache)

- **[academic-research-skills](https://github.com/Imbad0202/academic-research-skills)** by Imbad0202<br>Skills for finding, checking and reviewing academic sources.<br>Good for: learning how to check sources.<br>**Check first:** CC BY-NC: no commercial use


## Lists worth searching

- **[awesome-ai-game-dev-tools](https://github.com/SubmitGame/awesome-ai-game-dev-tools)** by SubmitGame<br>Daily list of AI game tools with data/tools.json for filtering.<br>Good for: finding new game tools.<br>**Open** (CC0 list, MIT code)

- **[awesome-mcp-servers](https://github.com/punkpeye/awesome-mcp-servers)** by punkpeye<br>Large list of MCP servers, quality varies.<br>Good for: connecting AI to an app.<br>**Open** (MIT)

- **[awesome-agent-skills](https://github.com/VoltAgent/awesome-agent-skills)** by VoltAgent<br>Large list of agent skills from companies and people.<br>Good for: finding a skill.<br>**Open** (MIT)

- **[awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code)** by hesreallyhim<br>Reviewed list of Claude Code tools, skills and guides.<br>Good for: claude Code add-ons.<br>**Check first:** CC BY-NC-ND: read it, do not republish it

- **[awesome-godot](https://github.com/godotengine/awesome-godot)** by godotengine<br>Official list of Godot add-ons.<br>Good for: godot tools.<br>**Check first:** CC BY 4.0: credit if you copy the list

- **[magictools](https://github.com/ellisonleao/magictools)** by ellisonleao<br>Long list of game development resources.<br>Good for: tools for any engine.<br>**Open** (MIT)

- **[awesome-cc0](https://github.com/madjin/awesome-cc0)** by madjin<br>List of CC0 art, models, sound and music.<br>Good for: assets with no credit needed.<br>**Open** (CC0)

- **[awesome-blender](https://github.com/agmmnn/awesome-blender)** by agmmnn<br>List of Blender add-ons and lessons.<br>Good for: blender tools.<br>**Open** (CC0)
