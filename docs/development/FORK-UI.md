# Fork appearance and upstream merges

Glasshouse Home uses its original styles in `server/assets/home.html`.
All widget slots stay 360 × 200 pixels in both layouts, including with bottom
rows and while rows scroll. Longer football lists scroll within the compact widget.

`server/assets/home-liquid-glass.css` is an empty compatibility hook retained
for existing route, deployment and merge checks. Its tracked hash protects the
removal of the glass theme. Keep it empty when merging official updates.
Saved text, accent and tile highlight colours continue to use Home's own styles.

## Merge an official update

Commit or stash existing work on the fork feature branch, fetch the intended
remote, then run:

```sh
git fetch upstream
python3 scripts/merge-preserving-ui.py upstream/main
scripts/check-all.sh
```

The helper refuses main and detached HEAD, requires a clean checkout, checks
the appearance before and after merging, and leaves the merge uncommitted for
review. It also compares protected file bytes against their pre-merge contents.
A conflict or failed appearance check leaves the merge in place to resolve;
`git merge --abort` cancels it. Commit only after reviewing the result and checks.
Push the feature branch to its existing PR; merging the PR remains the maintainer's call.

`python3 scripts/check-fork-ui.py` verifies stylesheet hashes, loading order,
key upstream selectors, server inlining, deployment and CI hooks. It runs in
`check-all.sh` and CI. Intentional appearance edits require review, followed by
`python3 scripts/check-fork-ui.py --record` to update the tracked hash manifest.
Never record a new baseline just to clear a failed upstream merge.

The checks catch missing integration and known selector changes, but cannot
prove visual compatibility with every upstream CSS change. Review browser
screenshots and test on a real TV after merging. Ordinary `git merge` does not
run the helper; bypassing it, deleting the checks, or installing an official
release over the fork can replace this appearance. Deploy from the fork's branch.
