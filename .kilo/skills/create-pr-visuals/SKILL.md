---
name: create-pr-visuals
description: Create a pull request against main and attach screenshots of the change to the PR description. Use only when the user explicitly asks to create a PR AND asks for screenshots, visuals, or a screenshot of the change.
---

# Create a PR with screenshots

Use this only when the user asked for visuals in the same request. On a plain "create PR", do not load this skill.

The screenshots are uploaded to GitHub as PR attachments. Nothing is committed, no media branch is created, and no files are added to the repo.

## Visual mode

- **Default: before and after** for each requested target.
- If the request says "after only", "only after", or "no before", capture just the after frame.
- Capture the before frame first:
  1. List the changed files that affect the view: `git diff origin/main...HEAD --name-only`.
  2. Temporarily restore the files that exist on `origin/main` with `git restore --source=origin/main --worktree -- <files>`; skip added or untracked files.
  3. Capture `before.png` with the same route and selector.
  4. Restore the branch versions with `git restore --source=HEAD --worktree -- <files>` and confirm `git status` is clean.
- If a target does not exist on `origin/main` (new route or new view), skip its before frame and say why.
- If the user names several targets, take one before/after pair per target; do not invent extras.

## Examples

- **Before + after (default):** `Create a PR to main with before/after screenshots of /metro-d-dem.`
- **After only:** `Create a PR to main with only after screenshots of /d8-filter.`
- **Several maps:** `Create a PR to main with before/after for /metro-d-dem and /d8-filter.`
- **Existing PR:** `Update PR 61 with before/after for /nepal.`
- **No visuals:** `Create a PR to main.` — the skill does not load.

Name the route explicitly when the change spans shared code; otherwise the route is inferred from the diff and the skill asks once if it is ambiguous.

## 1. State the plan first

Before doing anything, print one line:

```
Plan: capture <route> before/after at 1440x900 and attach them under "## Visuals".
```

If the route or the visible state is unclear, ask once and stop. Never guess a route.

## 2. Resolve the route

- Use the route the user named (for example `/arrow-lod-stream-3d`).
- Otherwise derive it from the diff:
  - `git diff origin/main...HEAD --name-only`
  - map changed files under `src/maps/<Dir>/` to an entry in `src/maps/config.js`
  - if the change is in shared code (`src/layers/`, `src/components/`), grep its importers before choosing
- If zero or several routes match, ask once: "which route and which state?"

## 3. Capture

Screenshots go to a temp directory outside the repo:

```bash
BRANCH="$(git rev-parse --abbrev-ref HEAD)"
OUT="/tmp/pr-visuals/$BRANCH"
```

For the default before/after pair, capture the before frame first (see Visual mode), restore the branch files, then capture the after frame:

```bash
bash .kilo/skills/create-pr-visuals/scripts/pr-shot.sh <route> "$OUT/after.png"
```

For after-only requests, skip the before frame.

The script reuses a dev server already running on port 5173 (VS Code, terminal — whichever) and never stops it. If that server returns a broken page — typically a stale dependency cache after `npm install` — it retries once on a temporary server on port 5199 and tells you to restart yours. Temporary servers are always shut down. It waits for the canvas, then until network requests have been quiet for 2 s (up to 30 s), then a short settle delay, and prints JSON with the output path, canvas size, and page errors.

- If the script exits non-zero, or reports no canvas, stop and report the error. Do not attach a screenshot that may be blank.
- If the image looks blank or half-loaded, retry once with `PR_SHOT_GL=headed` (a visible browser window renders WebGL on the GPU). Do not loop more than twice.
- Pass a different wait selector or settle time as the 3rd/4th arguments when a route needs it, e.g. `"$OUT/after.png" "[data-ready]" 6000`. Raise the 4th argument for heavy terrain that keeps streaming after network idle.

## 4. Write the PR body

Write `$OUT/body.md` with your file-write tool — do not use shell redirection, because `>` is blocked in this repo. The file must sit next to the images so relative paths resolve.

Start with a short summary derived from the diff (`git diff origin/main...HEAD --stat` and the commits): two to four bullets, no restating the code.

Default before/after:

```markdown
## Summary

- <what changed and why>
- <user-visible effect>

## Visuals

| Before | After |
| --- | --- |
| ![Before: <what changed>](./before.png) | ![After: <what changed now>](./after.png) |
```

For after-only, keep the summary and drop the before column:

```markdown
## Summary

- <what changed and why>

## Visuals

| After |
| --- |
| ![After: <what changed>](./after.png) |
```

Alt text must say what the reviewer should look at — not "screenshot".

## 5. Create or update the PR

The branch must be pushed before a new PR can be opened. Check with `git rev-parse --abbrev-ref --symbolic-full-name @{u}`; if it fails, run `git push -u origin HEAD`. Without an upstream, a non-interactive `gh pr create` fails instead of prompting.

Run from the repository root and pass absolute paths — `gh` needs a git repository, and `$OUT` lives outside it:

```bash
gh pr create --base main --body-file "$OUT/body.md" --attach "$OUT/before.png" --attach "$OUT/after.png"
```

For an existing PR, do not replace its whole description. Fetch the current body (`gh pr view <number> --json body --jq .body`), replace or append the `## Visuals` block, write the merged body to `$OUT/body.md`, then:

```bash
gh pr edit <number> --body-file "$OUT/body.md" --attach "$OUT/before.png" --attach "$OUT/after.png"
```

For an after-only request, drop the `before.png` argument and its reference in the body.

`gh` uploads the PNGs to GitHub and rewrites `./before.png` and `./after.png` in the body to the hosted URLs. If the body has no reference to a file, `gh` appends it instead — keep the references so the images stay in the `## Visuals` table.

Requires `gh >= 2.99` for `--attach`; verify with `gh pr create --help`.

## 6. Clean up

After `gh` exits successfully and the body shows `user-attachments` URLs, delete the temp folder from the repo root:

```bash
bash .kilo/skills/create-pr-visuals/scripts/pr-clean.sh
```

If capture or PR creation failed, keep the files so the upload can be retried.

## Rules

- Never commit screenshots, never push a media branch, never add files to the repo for this.
- Do not use `;`, `&`, or `>` in your own bash commands; call the script instead.
- One screenshot per state the user asked for. No decorative or duplicate shots.
- Default to before and after; switch to after-only only when the user asks.
- Delete the temp folder after a successful upload; keep it only while a retry may be needed.
- If capture fails, say exactly what failed and create the PR without visuals only if the user agrees.
- Re-running for the same PR replaces the body, so the `## Visuals` section is not duplicated.
