---
name: cande
description: Use when the user works on a website that is (or will be) hosted on Cande - deploying it ("deploy to Cande", "put it online", "send it to the client"), showing changes live instead of on localhost ("cande watch", "live preview", "live draft"), handling the client's comments ("what did the client say", "fix the comments"), bringing changes made on the Cande canvas back into the code ("cande pull", "deploy says behind", "make the Cande checks pass"), or writing and updating the site's memory file CANDE.md. Also when a folder has .cande/site.json.
---

# Cande

Cande hosts sites built with Claude Code and handles the handoff to the client: a preview link, a canvas where the client points and comments, approval, handing the site over, and publishing on the client's domain. Everything here goes through the `cande` command.

## Before anything

- Check that the command exists: `cande --help`. If it is missing, tell the user to install it with `npm install -g @withcande/cande` (Node 20 or newer). Don't install it yourself without asking, and never run `npx cande`.
- If a command says "Not signed in", ask the user to run `cande login` in their own terminal. It opens their browser and emails a sign-in link. Never ask for the token in the chat.
- A folder linked to Cande has `.cande/site.json`. Run commands from the site's folder, or pass the folder as the last argument.

## Deploy

```bash
cande deploy --note "what changed, in a few words"
```

- The first deploy needs an address: `cande deploy --name jock` gives `jock--<key>.withcande.app`. Pick a short name from the project, and confirm it with the user first, because the client sees it.
- It builds the site on this computer (Astro, Vite, Next.js with `output: "export"`, anything with a `build` script, or plain HTML), uploads only the files Cande lacks, and prints the preview link and the client link.
- Static sites only: no server code, API routes or databases. If the site needs them, say so before deploying.
- **If it says the site is "behind"**: someone changed it on Cande since this folder's last deploy. Run `cande pull` (below). Never use `--force` unless the user says to replace what is on Cande, because it undoes those changes.
- Every deploy is a new numbered version on the preview. Nothing goes live on the client's domain until someone publishes.

## Live draft instead of localhost

While working on a site that is already on Cande, start the live draft once, **in the background** (it keeps running):

```bash
cande watch --no-open
```

Give the user the draft link it prints, and the canvas link. On every save it rebuilds and uploads, and open pages reload themselves within about two seconds, keeping their scroll position. On the canvas, signed-in owners and editors get a **Show live draft** button. Drafts make no versions and the client never sees them. When a change is ready for the client, stop watching if you like and run `cande deploy --note "..."`. If the build fails, `cande watch` prints the error and keeps watching: fix it and save again.

## The client's comments

```bash
cande comments --json
```

Each comment has the client's words (`body`), the page and screen size (`device`: desktop, tablet or phone), and usually the element they pointed at: `el.selector`, `el.text`, `el.html`, and sometimes `el.source` (file and line). A `mark` means they drew an arrow, box or line; `mark.inside` names what it touched. Replies are in `replies`.

To work through them:

1. List the open ones and tell the user, in a sentence each, what the client asked for.
2. Find each element in the code by its text, selector or source line, and make the change. If they were on tablet or phone, the fix probably belongs in a media query for that size.
3. When a comment is unclear or asks for something you shouldn't decide (a price, a legal text, a new photo), don't guess: suggest a reply and, once the user agrees, send it with `cande comments reply <n> "..."`.
4. Deploy once for all of them: `cande deploy --note "Fixes from the client's comments"`.
5. Mark them: `cande comments fixed 3 4 7 --note "what you changed, in plain words for the client"`. The client sees it marked fixed on the canvas and can check it. Don't use `resolve`: that's for the client or for comments that need nothing.

Replies and "fixed" notes are read by the client, so write them plainly, without code words.

## Changes made on Cande: `cande pull`

On the canvas, the owner and editors change the site by asking Claude (clients only comment and approve). For sites that are built (Astro, Next.js…), Claude there changes the **code** as well as the built pages, and Cande keeps that code. So bringing it here is a merge, not a rewrite:

- **It mostly happens by itself.** While `cande watch` runs, it checks Cande every 10 seconds and pulls new versions into the folder. When Claude Code opens a linked folder, the Cande plugin pulls before the session starts and says what came in. Run `cande pull` yourself before editing if neither happened, and whenever a deploy says "behind".
- **Code changes** (from the canvas or from other editors' deploys) are written straight into the files. A file changed both here and on Cande keeps the local version, and Cande's is saved next to it as `<file>.cande-theirs`. Merge those by hand, delete the `.cande-theirs` copies, then deploy.
- **Checks.** Each canvas change also says what it put in the built page. The next build here (`cande deploy` or `cande watch`) looks for it. If the code doesn't build to the same thing, `cande deploy` refuses and lists what is missing (`"5 to 1,000" in index.html`): fix the code so the build shows it, then deploy. `cande watch` only warns. `--force` deploys anyway and replaces those canvas changes, so use it only when the user says so.
- **Built-page-only changes.** When Claude on the canvas could not change the code (text from a CMS, say), or for edits made before this existed, `cande pull` writes `.cande/pulled/v<a>-v<b>/CHANGES.md` with a diff of every built page that changed and `before/` and `after/` copies. Apply each change to the source: find the component or content that renders that HTML and make the same edit there. Pictures in `cande-uploads/` go into the folder the build copies as-is (often `public/cande-uploads/`), keeping the same path. Then build, compare with `after/`, run `cande pull --done`, and deploy. Until `--done`, `cande deploy` refuses, so these are never lost by accident.
- **Plain HTML sites** (no build): the folder is the site, so canvas changes are written straight in, the same way as code changes.

## The site's memory: CANDE.md

`CANDE.md` sits at the top of the site's folder. Cande gives it to Claude whenever someone asks for a change on the canvas, so changes made there follow the same design system and decisions. It is uploaded with the code and never served as part of the site.

- If a site has none, offer to write it. Start with `cande memory init` (a template) and fill it in from the code: the real colours (hex values and where each is used), fonts and sizes, spacing, corners, buttons, the voice of the copy, what the site is for and who it's for, and anything the user or client decided ("the logo stays black", "no stock photos").
- Keep it short and factual: a page or two. Write what someone needs to make a change that fits, not a history.
- Update it when a decision is made during your work with the user, and mention that you did.
- `cande memory` shows the copy Cande has. A new CANDE.md reaches Cande with the next deploy.

## Handing over (only when the user asks)

- `cande share`: the link the client opens to look at every screen size and comment, with no account.
- `cande status`: version, client link, approval, publish state, editors.
- `cande remix`: a link that gives the client their own copy of the site in their own Cande account (Framer-style): the version they approved, or the newest if nothing is approved. Once it is on, the client's link shows "Make it yours" after they approve. The designer keeps theirs, and the client can add the designer as an editor.
- `cande domain add www.example.com`, then `cande publish`: the owner connects the domain and puts a version live.

`publish`, `unpublish`, `remix`, `share --off`, `editors add/remove` and `deploy --force` affect what the client or the public sees. Run them only when the user asks for that specific action.
