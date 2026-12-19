# <img src="docs/icon.svg" width="42" alt=""> Hognose · Rattle Arcade

**The contract holds. The game breaks. Can you fix all ten?**

A city blacks out, a cargo loader duplicates a crate, and a bot busts its budget. Every program keeps its written promise. Your job is to find the bug that promise lets through, then choose the rule that fixes it.

**[Play all ten puzzles ↗](https://machatter1.github.io/rattle-arcade/)** &nbsp;·&nbsp; [How verification works](docs/verification.md) &nbsp;·&nbsp; [Build a level](CONTRIBUTING.md)

[![A player finds the blackout, repairs the rule and switches between the two outputs](docs/demo.gif)](https://machatter1.github.io/rattle-arcade/)

## Play

Download or clone this repository, then open [index.html](index.html) in a modern browser. The game works offline without installing the Rattle compiler, Node or any browser extensions.

1. Move the sliders or change a switch. Look for a disagreement between **Output** and **Expected**.
2. Select **Run test**. A counterexample opens three possible repairs.
3. Pick a rule that keeps every intended outcome and excludes every other outcome. If a proposed fix misses a case, the game shows you one.
4. Compare **Original** and **Fixed**. Open **View code** for the corresponding Rattle functions and a CSV of every case.

The ten levels are open from the start. Progress stays on your device. Sound is optional, and animation follows your reduced-motion preference. Use Tab to navigate, arrow keys to adjust inputs, Enter to test from a slider and Escape to close a dialog.

**Share** creates a level challenge, a specific set of inputs or a scorecard. You can save a 1200 × 630 PNG locally. On a public static host, shared text includes a link to the same level. Local files generate a fragment without exposing a path on your machine.

## What if we undo all ten fixes?

[Inspect the comparison in Twinspot](https://machatter1.github.io/rattle-arcade/guide/review/arcade.html). For each level, it pairs the repaired rule with the weaker original. A slider shows which return values the change admits. The [Field Guide](https://machatter1.github.io/rattle-arcade/guide/) also has short tours of the game and related tools.

## A one-line loophole

The first level promises that the city lights never exceed 224 units of brightness.

```rust
#[total]
pub fn neon_weak(signal: u8) -> u8
    ensures { result ≤ 224 }
{
    if signal > 224 { 0 } else { signal }
}
```

At a setting of 225 the program returns zero. Zero meets the ceiling, but the player wanted the lights to stay at maximum brightness. The [repaired function](src/lib.rt) states exactly what to return on both sides of the limit.

[Anthropic’s Rattle](https://github.com/anthropics/rattle) uses AnTT to express and check contracts. The arcade ships **20 Rattle functions**, a [native replay program](replay/src/main.rt) and a browser catalog containing both results for all **6,538 valid inputs**. The original implementations get **1,039 cases** wrong relative to the game rules.

All 6,538 pairs in the browser catalog came from the compiled Rattle replay. The browser reads those precomputed results. It checks proposed repairs by enumerating possible byte outputs. The native proof build is a separate step. See [What the checks establish](docs/verification.md) for the exact scope, commands and limitations.

## Check the project

The finite tests require Node 22.12 or newer. The second command also needs a Rust compiler.

```sh
npm test
npm run check:catalog
```

To exercise the browser and run accessibility checks, install the test-only dependencies.

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm run test:browser
```

For a native proof and replay, use a trusted, configured Rattle environment on x86-64 Linux.

```sh
RATTLE_HOME=/path/to/bootstrapped/checkout bash scripts/verify.sh
```

This command checks both versions, requires the deliberately broken control to fail at its return goal, and compares the replay stream with the shipped digest. See [native setup](docs/verification.md#native-checks) before running it.

## Host the game

Serve the repository as static files at any path, or select the branch root in GitHub Pages. The client needs only `index.html`, `assets/`, `game/` and `src/lib.rt`. There is no server process or analytics service. To preview locally over HTTP, run `python3 -m http.server 8000 --bind 127.0.0.1` and visit [localhost](http://127.0.0.1:8000/).

## Contribute

Have a contract that admits a surprisingly bad answer? [Design a level](CONTRIBUTING.md). Tiny, memorable examples are welcome.

This independent educational project uses an unaudited research preview with [known limitations](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md). Run native tools only on code and build inputs you trust.

Original code and art are [MIT licensed](LICENSE). The bundled Latin fonts [Space Grotesk](assets/space-grotesk-LICENSE.txt) and [Pixelify Sans](assets/pixelify-sans-LICENSE.txt) each use the SIL Open Font License 1.1.

---

[Three-step tour](https://machatter1.github.io/rattle-arcade/guide/#arcade/1) · [Rattle Field Guide](https://machatter1.github.io/rattle-arcade/guide/) · [Related project · Twinspot (Rattle Diff)](https://github.com/MacHatter1/rattle-diff)
