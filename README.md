# Tennessee Kaplan’s Arcade

A collection of original browser games. [Open the Arcade](https://tennesseekaplan.github.io/Arcade/) and choose a game. Each game shows its own controls. The Arcade also hosts early 3D playtests in the Bobby Workspace.

| On the Arcade | Repository folder | Status |
| --- | --- | --- |
| CODEX TEST GAME | [codex-test-game](codex-test-game/) | Playable rooftop runner |
| The Black Knight | [black-knight](black-knight/) | [The Pit](goblin-duel/) combat playtest and [Character Workshop](black-knight/workshop/) |
| Carl Eats Éclairs | [carl-eats-eclairs](carl-eats-eclairs/) | Playable |
| Chase’s Blackjack Table | [chases-blackjack-table](chases-blackjack-table/) | Playable |
| Desperados | [desperados](desperados/) | Playable |
| Kyle - A Derm’s Life | [kyle-a-derms-life](kyle-a-derms-life/) | Playable |
| Tallahassee Magic 8-Ball | [tallahassee-magic-8-ball](tallahassee-magic-8-ball/) | Playable |
| Doctor Bingo | [growler-country-bingo](growler-country-bingo/) | Playable |
| Tina’s World | [tinas-world](tinas-world/) | Restricted entry through the Arcade |
| The Legend of Bobby | [legend-of-bobby](legend-of-bobby/) | Experimental model viewer, Coastal Pass playtest, and Sandbox Beta |

## Preview locally

From the repository root, run:

```sh
python3 -m http.server 8731 --bind 127.0.0.1
```

Open [the local Arcade](http://127.0.0.1:8731/). Serve the repository root so the games can find their assets and shared JavaScript modules. The checked-in games and Bobby exports run from this server. Rebuilding Bobby’s Coastal Pass requires the [Godot toolchain](legend-of-bobby/README.md#reproduce-the-coastal-pass-build).

## Maintain and publish

- [Architecture](ARCHITECTURE.md) explains the shared browser code, run state, and deployment checks.
- [Game development decision guide](architecture/game-development/README.md) covers how to evaluate and share new systems.
- [Bobby maintenance guide](legend-of-bobby/README.md) covers assets, the Godot export, and desktop and touch smoke tests.

GitHub Pages publishes the repository root from `main`. For a game release, check the normal Arcade link after Pages finishes and confirm that it serves the expected build and assets. The [archived Desperados leaderboard](architecture/leaderboard/README.md) requires a separate backend. The live game shows the finishing time.

The repository has no top-level license. Third-party notices are included with the [Blueprint styles](shared/player/blueprint/LICENSE) and [Godot export](legend-of-bobby/preview/licenses/). Check reuse permission before redistributing original Arcade code or assets.
