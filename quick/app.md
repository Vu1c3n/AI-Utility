# Desktop app, or app that uses AI providers
**Use:** electron/electron (MIT) for Windows apps from web code, electron-builder (MIT) for the installer. Several AIs: vercel/ai (Apache). Offline AI: ollama/ollama (MIT).
**Do**
1. List the three things the user does most. Each takes one or two clicks.
2. Keys are typed by the user and kept with Electron safeStorage. Never in code, pages or logs.
3. Save on every change. Show what happened and how to undo it.
4. Every failure says what went wrong and what to do. Test with no internet and a wrong key.
5. contextIsolation on, nodeIntegration off.
**Check:** quick_check on the folder, start the app once from a clean state, one screenshot.
**More when:** a small tool may be enough -> quick/tool.md. Look -> quick/webpage.md. Packages -> quick/code.md. Another tool -> repos/apps.md.
