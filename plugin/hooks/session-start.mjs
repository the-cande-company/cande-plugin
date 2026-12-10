#!/usr/bin/env node
// When Claude Code opens a folder that is a Cande site, tell Claude which site it is and how many client comments wait,
// and pull anything changed on the Cande canvas first, so the session starts from what the client saw.
// Prints nothing in other folders, and never fails the session: any problem just means no note.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

let cwd = process.cwd()
try {
  const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}')
  if (typeof input.cwd === 'string') cwd = input.cwd
} catch {}

let link = null
try {
  link = JSON.parse(fs.readFileSync(path.join(cwd, '.cande', 'site.json'), 'utf8'))
} catch {}
if (!link?.site) process.exit(0)

const lines = [`This folder is the Cande site "${link.name}" (this folder last deployed or pulled version ${link.version ?? 'none'}). Use the cande skill for deploys, live drafts, client comments and CANDE.md.`]
const found = spawnSync('cande', ['comments', '--count'], { cwd, encoding: 'utf8', timeout: 6000 })
if (found.error?.code === 'ENOENT') {
  lines.push('The `cande` command is not installed on this computer, so tell the user before running any cande command (see the cande skill for how to install it).')
} else if (found.status === 0) {
  try {
    const c = JSON.parse(found.stdout.trim().split('\n').pop())
    if (c.version > (link.version ?? 0)) {
      // Bring it in now, so Claude starts from what the client saw. A pull never overwrites changes made here:
      // clashes are kept side by side as .cande-theirs files.
      const pulled = spawnSync('cande', ['pull'], { cwd, encoding: 'utf8', timeout: 25000 })
      const said = (pulled.stdout || '').trim().split('\n').slice(0, 40).join('\n')
      if (pulled.status === 0) lines.push(`Cande had version ${c.version}, newer than this folder (someone changed it on the canvas or deployed), so it was pulled into this folder just now. What \`cande pull\` said:\n${said}\nTell the user briefly what came in. If it mentions CHANGES.md or .cande-theirs files, deal with those before other work.`)
      else lines.push(`Cande has version ${c.version}, newer than this folder, but pulling it failed: ${(pulled.stderr || pulled.error?.message || '').trim().slice(0, 300)}. Run \`cande pull\` before changing files.`)
    } else if (c.version !== link.version) lines.push(`This folder says version ${link.version}, but Cande has ${c.version}. Ask the user before deploying.`)
    if (c.open) lines.push(`The client left ${c.open} open comment${c.open === 1 ? '' : 's'}. Mention this to the user; \`cande comments --json\` lists them.`)
    if (c.fixed) lines.push(`${c.fixed} comment${c.fixed === 1 ? ' is' : 's are'} marked fixed and waiting for the client to check.`)
  } catch {}
} else if (/sign in|signed_out|Not signed in/i.test(found.stderr || '')) {
  lines.push('The `cande` command is not signed in. The user can run `cande login` in a terminal.')
}
if (!fs.existsSync(path.join(cwd, 'CANDE.md'))) lines.push('There is no CANDE.md (the site memory) yet. Offer to write one when it fits.')
process.stdout.write(lines.join('\n') + '\n')
