# Add a level

Start with one sentence about what a player wants. Then find a weaker statement that sounds reasonable but admits a surprising result. The best examples are easy to see in a single picture.

## Example

A brightness limiter promises to return at most 224. Returning zero above the limit keeps that promise and turns the city lights off. The intended rule preserves every lower value and returns 224 above the cap.

## Checklist

- Give the level a short lowercase identifier, a name, one to three byte inputs and a single byte result. Keep the input space small enough to inspect exhaustively.
- Add a pair of `#[total]` functions named `ID_weak` and `ID_fixed` to [src/lib.rt](src/lib.rt). Keep their domains identical and use one line per contract clause. Never disable proofs or add an axiom to make a puzzle build.
- Add the matching loops in [replay/src/main.rt](replay/src/main.rt). Emit the original and corrected bytes in order, with the last input varying fastest.
- Add the fields, intended behavior, weak predicate, hint and three candidate rules to [game/levels.js](game/levels.js). One choice must determine the right output for every case. Give each decoy a concrete failure.
- Draw a 320 × 192 scene using [game/pixels.js](game/pixels.js). Register a background and a dynamic renderer under the same identifier. Add the script to [index.html](index.html) if it lives in a new file. The textual readout must convey the result without relying on color or animation.
- Extend [the finite tests](test/game.test.cjs), [contract tests](test/contracts.test.cjs) and [browser route](test/browser.cjs). If a new operator is needed, give it an explicit restricted interpretation and unit tests.
- Regenerate the catalog with `node scripts/catalog.mjs --from /path/to/replay.bin`. For local iteration with Rust, `node scripts/catalog.mjs` runs the shared bodies. Include the source, catalog and digest changes together.
- Update the counts in the documentation and check the level rail and scorecard if the number of levels changes.

Run the [verification steps](docs/verification.md). In a pull request, include a screenshot, one valid counterexample, the missing condition, the check commands and their results. Say which native checks still need a trusted machine.

For a level idea without a patch, open an issue with the input, the program’s actual output, the human expectation and the promise both satisfy.
