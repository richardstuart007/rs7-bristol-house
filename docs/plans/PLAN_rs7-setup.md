# PLAN_rs7-setup — rs7-bristol-house

## Title
rs7 setup — copy of bristol-house as the new rs7-bristol-house project (new GitHub repo, database, rs7-shared)

## Plan
- [x] 3) Git and GitHub — set up now (git init, GitHub repo, origin set). Nothing is committed or pushed until step 10.
  - Claude checks gh is signed in as richardstuart007, and whether the repo already exists (if it does, skip gh repo create and only check origin points at it):
    gh auth status
    gh repo view richardstuart007/rs7-bristol-house
  - Then Claude runs:
    git init -b main
    gh repo create richardstuart007/rs7-bristol-house --private --source . --remote origin
    git remote -v
  - No commit before step 10. If git add was run early (before step 5), step 10's git add -A brings the staged files up to date.
- [x] 4) Databases & .env
  - User runs in pgAdmin (nothing connected to local_bristol-house — stop the old project's dev server first; both hyphenated names need the double quotes):
    CREATE DATABASE "rs7-bristol-house" TEMPLATE "local_bristol-house";
  - .env.locallocal: point POSTGRES_URL at rs7-bristol-house. Remove POSTGRES_DATABASE= if nothing reads it.
  - .env.locallocal: delete the redundant POSTGRES_USER= / POSTGRES_HOST= / POSTGRES_PASSWORD= lines (nothing reads them; the connection comes only from POSTGRES_URL). Keep POSTGRES_DATABASE_LOCATION (the header badge uses it).
  - .env.localprod is out of scope — leave it alone (it currently points at infostore_prod; fixed in a later step, not now).
- [x] 5) Update the shared references
  - Read-only audit first: table of every reference to nextjs-shared, C:\claude\github, old project names, old repos (richardstuart007/bristol-house etc.), *.vercel.app addresses, and database names in the .env files. Mark "decide" where unclear. Include the bare "dev" script in package.json (keep or remove — locallocal/localprod are the ones used).
  - Agreed changes are added to this plan as sub-steps, then #code:
    - nextjs-shared -> rs7-shared: imports, package.json dependency ("rs7-shared": "github:richardstuart007/rs7-shared"), next.config transpilePackages, Tailwind @source / content paths (tailwind.config.ts too), comments
    - rs7-shared has the same file layout as nextjs-shared — file paths inside it just get the prefix swapped (nextjs-shared/... -> rs7-shared/...); no re-check after install
    - package.json "name" -> rs7-bristol-house
    - C:\claude\github paths -> C:\claude\rs7 (or removed). "GitHub" meaning the remote host stays.
    - comments naming old projects updated
  - Each "decide" item (old project history, old URLs or redirects, references to old plans or docs, unused environment variables) agreed before it is changed.
  - Audit result — changes (agreed by the step-5 rules):
    - [x] package.json: "name" bristol-house -> rs7-bristol-house; dependency "nextjs-shared": "github:richardstuart007/nextjs-shared" -> "rs7-shared": "github:richardstuart007/rs7-shared"
    - [x] next.config.mjs: transpilePackages ['nextjs-shared'] -> ['rs7-shared']
    - [x] src/app/globals.css: @source "../../node_modules/nextjs-shared/src" -> rs7-shared
    - [x] tailwind.config.ts: content './node_modules/nextjs-shared/src/**' -> rs7-shared
    - [x] Imports nextjs-shared/... -> rs7-shared/...: src/app/layout.tsx, src/app/owner/layout.tsx, src/app/owner/page.tsx, src/lib/areas.ts, src/lib/content.ts, src/lib/items.ts, src/lib/kinds.ts, src/lib/rooms.ts, src/ui/owner/ContentAdmin.tsx, src/ui/owner/PlanAdmin.tsx
    - [x] Comments nextjs-shared -> rs7-shared: scripts/schema.sql (lines 4-5), src/app/owner/layout.tsx, src/app/owner/page.tsx, src/ui/owner/ContentAdmin.tsx
  - Audit result — "decide" items (agreed "as recommended"):
    - [x] D1 package.json bare "dev" script — removed (it ran against whatever .env held, on the default port)
    - [x] D2 src/lib/constants.ts comment citing docs/plans/PLAN_bristol-house-guest-guide.md — reference removed, "Placeholder until hosting / domain is decided." kept
    - [x] D3 src/lib/constants.ts GUEST_GUIDE_SITE_URL = 'https://bristol-house.example.com' — left as-is (named after the house, a placeholder)
  - Found during step 5 (agreed: replicate the floorplan location for now — keep docs/floorplan/floorplan.svg):
    - [x] D4 User runs, then Claude checks the file exists:
      Copy-Item -Recurse "C:\claude\github\bristol-house\docs\floorplan" "C:\claude\rs7\rs7-bristol-house\docs\floorplan"
    - D4 background: src/lib/floorplan.ts readFloorPlan() reads docs/floorplan/floorplan.svg at runtime (process.cwd()/docs/floorplan) — the docs folder was not copied, so the file is missing; the /owner Plan tab (and any page calling readFloorPlan) will fail, and the build may fail if a page prerenders it. Proposed: user copies the folder from the old project before step 8.
  - Not changed in step 5: .env still names local_bristol-house (replaced in step 7); .env.localprod names infostore_prod (later step, out of scope); "Bristol House" as the house's display name stays.
- [x] 6) Project .gitignore
  - Replace .gitignore with project-specific patterns only, plus .env* as a backstop:
    # Project-specific ignores only — common patterns in ~/.claude/shared/gitignore_global
    # .env* repeated here as a backstop: the global file is on Google Drive and is silently skipped if Drive isn't available
    .env*
  - Remove every line the global file already covers (.vercel, node_modules, .next, AGENTS.md, ...) and any .env variant such as .env*.local.
  - Add any genuinely project-specific pattern below the backstop line.
  - If AGENTS.md is already tracked, untrack it:
    git rm --cached AGENTS.md
- [x] 7) Replace .env with .env.locallocal — Claude does this without asking, after step 4:
    Copy-Item .env.locallocal .env -Force
  - Then check they are identical (no output means identical) and report the result:
    Compare-Object (Get-Content .env) (Get-Content .env.locallocal)
  - Leave .env like this through step 10 — no localprod in between.
- [x] 8) #reinstall — run the skill (deletes node_modules / .next / package-lock.json, npm install fetching rs7-shared from the private GitHub repo, tsc, build). Confirm the installed rs7-shared commit it reports matches the latest rs7-shared commit on GitHub.
- [x] 9) Test locally — locallocal only (port 4090)
  - Pages styled correctly, the admin pages load.
  - New rows land in rs7-bristol-house, not local_bristol-house.
- [x] 10) #commit
  - First check no secrets will be committed — every .env file listed as ignored, none in the status list (if one is, stop and fix before #commit):
    git check-ignore .env .env.locallocal .env.localprod
    git status --short
  - Any manual SQL from earlier steps confirmed as run first.
  - Then #commit: type-check and build, patch version bump, first commit (git add -A), push to GitHub (push.autoSetupRemote sets the upstream), then this plan moved to docs/archive and that move committed and pushed too.
  - Check the commit is on GitHub:
    git log --oneline -3
    git status -sb

## Changes
### Step 3 — Git and GitHub
- gh auth status: logged in as richardstuart007. rs7-bristol-house did not exist on GitHub before this step.
- git init -b main; gh repo create richardstuart007/rs7-bristol-house --private --source . --remote origin
- origin = https://github.com/richardstuart007/rs7-bristol-house.git (fetch/push). Nothing committed or staged.
### Step 4 — Databases & .env
- User ran in pgAdmin: CREATE DATABASE "rs7-bristol-house" TEMPLATE "local_bristol-house";
### .env.locallocal
- POSTGRES_URL now points at database rs7-bristol-house (was local_bristol-house).
- Removed POSTGRES_USER / POSTGRES_HOST / POSTGRES_PASSWORD / POSTGRES_DATABASE — no project file reads them. rs7-shared not yet installed, so re-grep node_modules/rs7-shared for POSTGRES_DATABASE after step 8.
- Kept POSTGRES_DATABASE_LOCATION. .env.localprod untouched.
### Step 5 — shared references (nextjs-shared -> rs7-shared)
### package.json
- "name" bristol-house -> rs7-bristol-house; dependency nextjs-shared -> "rs7-shared": "github:richardstuart007/rs7-shared"; bare "dev" script removed (D1).
### next.config.mjs
- transpilePackages ['rs7-shared'].
### src/app/globals.css, tailwind.config.ts
- Tailwind @source / content paths -> node_modules/rs7-shared/src.
### src/app/layout.tsx, src/app/owner/layout.tsx, src/app/owner/page.tsx, src/lib/{areas,content,items,kinds,rooms}.ts, src/ui/owner/{ContentAdmin,PlanAdmin}.tsx
- Imports (and header comments) nextjs-shared/... -> rs7-shared/...
### scripts/schema.sql
- xlg_logging header comments now name rs7-shared.
### src/lib/constants.ts
- Removed the reference to the uncopied old plan file (D2); GUEST_GUIDE_SITE_URL unchanged (D3).
### docs/floorplan/floorplan.svg
- D4: user copied docs/floorplan from the old project (location kept as-is for now); confirmed present.
### Step 6 — .gitignore
- Replaced with the header + .env* backstop only. The old file had no other patterns (it only held a header pointing at ~/.gitignore_global); no project-specific patterns needed.
- AGENTS.md is not tracked (nothing committed yet) — no git rm --cached needed.
- git check-ignore lists .env, .env.locallocal, .env.localprod as ignored.
### Step 7 — .env
- Copy-Item .env.locallocal .env -Force; Compare-Object reported no differences — .env now points at rs7-bristol-house (local).
### Step 8 — #reinstall
- node_modules / package-lock.json / .next did not exist (not copied) — nothing to delete.
- npm install --legacy-peer-deps: 77 packages, 0 vulnerabilities. New package-lock.json created.
- Forced rs7-shared resolution: rs7-shared 2.1.99 @ commit 592f70e2 — matches latest main on GitHub (592f70e2eb5d).
- Step-4 follow-up: node_modules/rs7-shared reads none of POSTGRES_DATABASE / USER / HOST / PASSWORD — removing them was safe.
- npx tsc --noEmit passed; npm run build passed (/, /_not-found, /owner all static).
### Step 9 — local test
- User tested on locallocal (port 4090) and continued.
### Step 10 — pre-commit checks
- git check-ignore: .env, .env.locallocal, .env.localprod all ignored; none appear in git status --short.
- Manual SQL: only CREATE DATABASE "rs7-bristol-house" (step 4) — run by the user.

## Testing
- [ ] http://localhost:4090/ (locallocal) — guest page styled correctly (rs7-shared Tailwind classes applied)
- [ ] http://localhost:4090/owner — Plan, Content, Logging, Cache, Session Storage tabs load; Plan tab shows the floor plan
- [ ] Add/edit a row on the owner page and confirm it lands in rs7-bristol-house, not local_bristol-house
- [ ] github.com/richardstuart007/rs7-bristol-house shows the commit; no .env file in the repo
