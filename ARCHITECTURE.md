# Arcade architecture

Each game lives in its own top-level folder and publishes through GitHub Pages. Shared browser code lives in `shared/player/`.

## Repository layout

The [Arcade homepage](index.html) lists games and links to their top-level folders. Game logic and assets stay with each game. Several games use inline JavaScript, while Doctor Bingo and Tina’s World load project-local modules. Bobby keeps its Godot source and web exports in its own folder.

- [game-page.js](shared/player/game-page.js) adds Back to Arcade and handles browser restoration and touch selection.
- [controller.js](shared/player/controller.js) provides keyboard actions, a joystick, a D-pad, and action buttons for games that adopt it.
- [layout.css](shared/player/layout.css) holds common browser layouts and landscape touch spacing. Individual games still own their scene sizing and control placement.
- [Player UI reference](architecture/player-ui/index.html) shows the shared presentation patterns.

## Start each visit fresh

Add the shared page module to each game’s HTML. This path assumes the page is one folder below the Arcade root.

```html
<script type="module" src="../shared/player/game-page.js"></script>
```

Initialize a new run when the page loads and keep gameplay state in memory. The shared module reloads a game if Back or Forward restores it from the browser’s back-forward cache. Switching tabs does not end a visit. Save preferences such as mute separately from run state.

## Archived hosted leaderboard design

The [leaderboard archive](architecture/leaderboard/) contains the backend and deployment instructions. Live Desperados shows the finish result without an online leaderboard.

In the archived design, GitHub Pages serves the game and leaderboard interface. A separate hosted API and database would accept finished scores and return per-game rankings. Games would submit a nickname and a completed result only when the player chooses to post it. Leaderboard entries are independent of the current run.

A first version could use Supabase with an Edge Function that validates submissions, limits posting frequency, and keeps database write credentials on the server. Desperados can rank finish time in milliseconds, fastest first. Browser-reported scores are suitable for casual play. Stronger verification would require additional server-side evidence.

## New game decisions

Use the [game development decision guide](architecture/game-development/) to choose what to reuse, adopt, adapt, build, or defer. The guide covers the test to run before sharing a system across games.

## Deployment and smoke checks

GitHub Pages serves `main` from the repository root. Keep game URLs stable and resolve assets relative to their pages so the site works under `/Arcade/`. The static pages and committed Godot exports are the deployable files.

1. Serve the root over HTTP using the [README command](README.md#preview-locally).
2. Launch the changed game from the homepage. Check its controls, any sound activation, reload behavior, and Back to Arcade.
3. For shared browser changes, compare Desperados start, reload, and return navigation before and after the change. Also test a second game that uses the changed code.
4. After Pages publishes, open the normal Arcade link and verify that the public page and dependent files match the intended version.

The repository includes [Bobby browser smoke tests](legend-of-bobby/README.md#browser-smoke-tests). The other game checks above are manual. Tina’s World uses a client-side gate, so Pages still serves its game files as static assets.
