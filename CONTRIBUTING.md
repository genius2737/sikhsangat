# Branching and backups

Note (23 Dec 2026): on GitHub the default branch is now `gurbani-consolidated`, and pull requests are merged into it. The remote has no `develop` or `main` branch at the moment. The plan below is the original one. The owner decides whether to bring `develop` and `main` back (docs/NEEDS-HUMAN-docs.md).

```
main        stable, always runnable. Tagged releases (v0.1.0 ...)
 └─ develop integration branch
     ├─ feature/design-system     restyle the app to the approved design
     ├─ feature/hukamnama-banidb  verify BaniDB mapping, offline cache
     ├─ feature/nitnem-reader     reader polish, resume position
     ├─ feature/simran            counter polish, history
     ├─ feature/sakhis            list + story screens
     ├─ feature/admin-dashboard   dashboard polish
     ├─ feature/docker-deploy     deploy the backend
     └─ extras (each flips its feat_ flag on when done):
        feature/sggs-reader, feature/listen, feature/gurus, feature/calendar,
        feature/gurdwaras, feature/gurmukhi, feature/baby-names, feature/notifications
```

Rules
1. Never commit directly to `main` or `develop`. Branch from `develop`.
2. Small commits, messages like `feat(simran): add haptic feedback`.
3. Push the branch every day (`git push`). The remote copy is your backup.
4. Open a pull request into `develop`; CI must pass. Merge, then delete the branch.
5. When `develop` is stable: PR `develop` into `main`, then `git tag v0.x.0 && git push --tags`.
6. Turn on branch protection for `main` and `develop` in GitHub settings (require PR + CI).

Start a feature:
```
git switch develop && git pull
git switch feature/simran   # or: git switch -c feature/new-thing
```
