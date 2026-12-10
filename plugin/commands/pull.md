---
description: Bring changes made on the Cande canvas back into this code
---
Use the cande skill to run `cande pull` here. Code changes made on the canvas are merged into the files directly; tell me which files changed. If it left `.cande-theirs` files, merge them. If it wrote built-page-only edits to `.cande/pulled/.../CHANGES.md`, apply every change to the source, build to check the result matches `after/`, then run `cande pull --done`. Ask before deploying.
