# Hosting: GitHub Pages

The site is <https://liquid-bb.github.io/>, served by GitHub Pages from the repository `liquid-bb/liquid-bb.github.io`. The only deploy path is the `deploy` job in `.github/workflows/ci.yml`. The earlier Cloudflare Pages setup belonged to the original project and is not used here.

**No token belongs in this repository.** Deploying needs none; see [Tokens](#tokens).

## How a push becomes the site

**On this fork, a push currently starts no run.** The workflow declares `push` to `main`, and Actions is enabled, but GitHub's fork workflow gate has kept every push so far from starting a `ci` run; all runs to date were manual `workflow_dispatch` runs. Until an owner enables workflows once in the Actions tab (see [Run it again](#run-it-again)), after every push to `main` start the run by hand. A push alone will not publish.

Once workflows are enabled on the fork:

1. A commit lands on `main`, and the `ci` workflow starts.
2. The `checks` job runs typecheck, lint, unit tests, build and budget. If all pass, it uploads `dist/` as the Pages artifact.
3. The `deploy` job, shown as **Deploy to GitHub Pages**, waits for `checks` and then publishes that artifact.

If `checks` fails, nothing is published and the previous site stays up.

| Trigger | `checks` | `e2e` | `deploy` |
| --- | --- | --- | --- |
| Push to `main` | yes | yes | yes |
| Manual run on `main` | yes | yes | yes |
| Manual run on another branch or tag | yes | yes | no |
| Pull request | yes | yes | no |

- **`e2e` does not block the deploy.** It runs alongside `checks`, so the site can go live while the browser smoke test is still running, or after it has failed. Read its result yourself.
- **The records check only warns.** `tools/records-check.mjs` can fail without failing `checks`, so read its step output.
- **Deploys do not overlap.** A deploy in progress is allowed to finish. If several are waiting, GitHub keeps only the newest.

## Deploy

Run the same checks locally first. `pnpm budget` needs `python3` with Pillow installed.

```bash
pnpm install --frozen-lockfile
pnpm typecheck && pnpm lint && pnpm test && pnpm build && pnpm budget
git push origin main
```

Then [verify](#verify). There is no separate publish command.

## Verify

1. Open [Actions → ci](https://github.com/liquid-bb/liquid-bb.github.io/actions/workflows/ci.yml) and select the run for your commit.
2. Confirm that `checks` and **Deploy to GitHub Pages** are green.
3. Read `e2e` separately. If it is red, the whole run shows red even though the site was published. On failure, a `playwright-report` artifact is kept for 7 days.
4. Open [Deployments](https://github.com/liquid-bb/liquid-bb.github.io/deployments) and confirm that the latest `github-pages` deployment names your commit.
5. Open the site and the notes page in a private window, and check that the scene, fonts and assets load:

```bash
curl -sI https://liquid-bb.github.io/ | head -n 1
curl -sI https://liquid-bb.github.io/notes.html | head -n 1
```

Both should return `200`. That proves only that the pages are reachable; the deployment record shows which commit is live. If the old version still appears, reload without cache, since Pages lets browsers cache files for a short time.

## Run it again

**To rebuild the current `main`**, open [Actions → ci](https://github.com/liquid-bb/liquid-bb.github.io/actions/workflows/ci.yml), choose **Run workflow**, select `main` and confirm. This needs write access to the repository. With the GitHub CLI already signed in:

```bash
gh workflow run ci.yml --ref main
gh run list --workflow ci.yml --limit 5
```

A manual run accepts a branch or tag, not a commit hash, and only `main` deploys.

**To retry a failed run**, open it and choose **Re-run jobs**. A re-run uses that run's original commit, not the current `main`.

- The Pages artifact is kept for 1 day. After that, re-running `deploy` alone has nothing to publish, so re-run all jobs or start a new run.
- If `deploy` reports multiple `github-pages` artifacts after a re-run, start a new run instead.

**If a push starts no run** (currently every push on this fork), the owner enables workflows once: open [Actions](https://github.com/liquid-bb/liquid-bb.github.io/actions) and click **"I understand my workflows, go ahead and enable them"** in the banner for the forked repository. Until that is done, every deploy needs a manual run: **Run workflow** in the Actions tab, or `gh workflow run ci.yml --ref main`.

## Roll back

There is no rollback button or job in this workflow. The site changes only when a run deploys.

### Standard: revert on `main`

```bash
git switch main
git pull --ff-only
git log --oneline -n 10
git revert <bad-commit>
git push origin main
```

For a merge commit, use `git revert -m 1 <merge-commit>`. The push starts a normal run, so [verify](#verify) it like any other deploy. This keeps `main` and the site in agreement.

The revert must pass `checks` too. If it does not, the bad version stays live until a passing commit reaches `main`.

### Stopgap: re-run an older good run

1. In Actions, open the last good `ci` run that was a push to `main` or a manual run on `main`.
2. Choose **Re-run all jobs**. This rebuilds and publishes that older commit.
3. Revert the bad commit on `main` as well. Otherwise the next deploy from `main` brings it back.

GitHub allows re-runs only for 30 days after the original run. This route has not yet been tried on this repository.

The Deployments page helps you find the last good commit. It is a history, not a way to restore a version.

## What Pages cannot do

- **Run server code.** It serves static files only: no functions, database or server-side secrets. Everything in `dist/` is public.
- **Set custom response headers.** A `_headers` file has no effect. A content security policy would have to be a `<meta>` tag, which does not support every directive. Features that need special headers, such as cross-origin isolation, are not available from Pages alone.
- **Apply redirect or rewrite rules.** A `_redirects` file has no effect. Hash routes such as `/#/jordan` work because the server only sees `/`. An unknown path returns a 404.
- **Preview pull requests.** This workflow gives them no URL. Review them locally with `pnpm build` and `pnpm exec vite preview`.
- **Host more than one version.** The repository has one live site, and each deploy replaces it.
- **Grow without limit.** GitHub caps a published site at 1 GB, and sets a soft bandwidth limit of 100 GB per month. See [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

The original's Cloudflare address was blocked by some Russian ISPs. That finding does not carry over to `github.io`, and no equivalent test of this address has been recorded. Pages supports a custom domain if one is ever needed; none is set up.

## Repository settings

These are already in place. Check them if deploys stop working, or when setting up a new copy:

- **Settings → Pages → Build and deployment → Source** is **GitHub Actions**, not "Deploy from a branch".
- Actions and the `ci` workflow are enabled. A fork may need this done by hand.
- The `github-pages` environment allows deployments from `main`.

## Tokens

Never put a personal access token, password or key in this repository. That includes source files, docs, workflow files, `.env` files and commit messages.

The deploy uses credentials that GitHub issues to the job while it runs. The `deploy` job asks only for `pages: write` and `id-token: write`; the rest of the workflow has `contents: read`. There is no deploy secret to create, store or rotate.

Pushing from your own machine does need your GitHub sign-in. Keep it in the GitHub CLI, a system credential manager or an SSH key, not in a file here or in the remote URL.

If a token is ever exposed in a commit, chat, log or screenshot:

1. Revoke it in GitHub under **Settings → Developer settings → Personal access tokens**.
2. Create a replacement only if one is still needed, with the narrowest access that works.
3. If it was committed, remove it from the files too. Deleting it does not make it safe, because it remains in the history, so always revoke first.

**Owner action:** an access token for this project was pasted into a chat. Revoke and replace it after this round's push, if that has not been done. The deploy does not depend on it.

## First deploy

- The first run, `51629188384`, failed at `pnpm budget` because the runner had no Pillow, so nothing was published. Commit `a8101a1` added Python 3.12 and Pillow to `checks`.
- The first push did not start a run by itself. The workflow was enabled, and run `51630112104` was started manually after the fix.
- In that run, `checks` and `deploy` passed. `/` and `/notes.html` returned `200`, and fonts and assets loaded. `e2e` was still running when last checked, so its result is not recorded here.
- The site went live with the inherited bright palace on purpose, to prove the deploy path before the look changes.
