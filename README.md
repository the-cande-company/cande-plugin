# Cande for Claude Code

A Claude Code plugin that knows how to work with Cande: deploy a site, show a live draft while you work instead of localhost, read and fix the client's comments, bring canvas edits back into the code, and keep the site's memory (`CANDE.md`).

## Install

1. Install the `cande` command (needs Node 20 or newer):

   ```bash
   npm install -g @withcande/cande
   ```

2. Sign in once: `cande login` (opens the browser and emails a sign-in link).

3. In Claude Code, add the marketplace and install the plugin:

   ```
   /plugin marketplace add the-cande-company/cande-plugin
   /plugin install cande@cande
   ```

## What it adds

| | |
|---|---|
| `cande` skill | Claude uses it whenever you deploy, ask about client comments, pull, or work on CANDE.md |
| `/cande:deploy [note]` | Deploy and give the preview and client links |
| `/cande:watch` | Start the live draft in the background |
| `/cande:comments` | Read the client's open comments, fix them, deploy, mark them fixed |
| `/cande:pull` | Bring canvas edits into the code and clear them |
| `/cande:memory` | Write or update CANDE.md from the code |
| Session hook | In a folder linked to Cande: which site it is, whether Cande has a newer version, and how many comments wait |
