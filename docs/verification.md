# What the checks establish

A player breaks a **human expectation** while the implementation still satisfies its written contract. A counterexample here is evidence of a gap between the two. It says nothing about the soundness of AnTT.

**Catalog provenance.** The shipped browser catalog was regenerated from the native Rattle replay. On 19 December 2026 all three positive targets built, and the intentionally broken control failed at `neon_fixed-returns`. The compiled program emitted 13,076 bytes. Every byte matched both the earlier portable replay and the [published digest](../replay/expected.sha256).

The check used Bazel 9.3.1 in x86-64 Linux, [upstream source 3237c14](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56) and the checksum-pinned compiler from the [community toolchain](https://github.com/rattle-tools/rattle-toolchain/releases/tag/v0.1.0). The toolchain was prebuilt. The standard library and project proofs were checked locally. The compiler executable's SHA-256 was `f33002fbf311d44a0c1d4df229dbcbed5bdb06e401a992fb12f615fdc35747e0`.

| Output | SHA-256 from the recorded build |
| --- | --- |
| Library theorem | `d1c2736ab6a0dcae070327b9696be628f74f235cff609f0c9b37877730ac2f38` |
| Native replay executable | `c814e51329e044617b5ebbee591c69604b0b89ad1053c521389c41a3ce4f76e4` |
| Paired replay outputs | `515fc6485ad06efb53631f02dcc76c29aec86d1636e0671f958c9f66a20b9c26` |

## Three separate checks

1. **Native contracts.** The [library](../src/lib.rt) contains ten pairs of total Rattle functions. Each pair shares a domain. One contract states a limited guarantee and the other specifies a unique result. [Rattle’s default tactic](../proofs/Lib.antt) attempts the obligations in a full Bazel build. The Arcade targets declare no added axioms or proof exclusions.
2. **Execution.** The [native harness](../replay/src/main.rt) visits each valid input and emits two bytes in order, original output first and repaired output second. The last argument varies fastest. [The catalog builder](../scripts/catalog.mjs) checks the stream against the game model, then embeds the original source and Base64 data in [programs.js](../game/programs.js).
3. **Gameplay.** The browser reads this table, displays its two outputs and evaluates proposed repairs. To win, the original rule plus the new condition must allow the intended byte and exclude the other 255 bytes for every input. A failed repair produces a concrete witness. The game never compiles code submitted by a player.

The [contract tests](../test/contracts.test.cjs) separately interpret the small expression subset used by these levels. They check every input bound against the interface and both postconditions against all **1,673,728 input/output combinations**. They reject unrecognized notation. This test interpreter has no access to the AnTT kernel.

The [game tests](../test/game.test.cjs) also verify that the displayed source matches the crate, that every original output satisfies its limited guarantee, that every corrected output matches the independent game model and that exactly one proposed repair per level is complete.

## Cases by level

| Level | Question | Valid inputs | Original mismatches |
| --- | --- | ---: | ---: |
| Neon blackout | Does an upper bound imply clipping? | 256 | 31 |
| Ghost cargo | Can a sorted pair lose a weight? | 81 | 36 |
| Midnight club | Are both entry conditions required? | 50 | 9 |
| Tower drift | What happens on arrival? | 81 | 8 |
| Pirate split | Do separate payouts fit the common purse? | 33 | 16 |
| Lost beat | Does a wrap preserve excess steps? | 32 | 6 |
| Coral courier | Does the quote match the requested island? | 162 | 72 |
| Photo finish | Who wins a tie? | 288 | 12 |
| Bot budget | Does the bot account for past spending? | 5,151 | 820 |
| Critical mass | Does the fan remember its previous state? | 404 | 29 |
| **All levels** | | **6,538** | **1,039** |

A few output labels combine the raw result with context. For example, Ghost cargo shows both sorted slots, and Bot budget shows total spending. The CSV export contains the raw return bytes and the input arguments.

## Native checks

The reference source version is [anthropics/rattle at 3237c14](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56). Follow its [bootstrap instructions](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md#building-from-source) on x86-64 Linux with AVX2. Use Bazel 9.3.1 or Bazelisk as `bazel`. The project uses a separate Bazel module, so set `RATTLE_HOME` to the checkout containing `rattle/`, `antt/` and `x86-model/`.

From the root of Rattle Arcade, run the following commands.

```sh
export RATTLE_HOME=/absolute/path/to/bootstrapped/checkout
bash scripts/verify.sh
npm test
```

If your local Bazel configuration already resolves `@rattle`, you can omit the environment variable. The script checks these targets.

| Bazel target | Expected outcome |
| --- | --- |
| `//:arcade` | Build all twenty functions and check their proofs |
| `//controls/good:good` | Accept the repaired brightness implementation under the exact contract |
| `//controls/bad:bad` | Reject the original brightness implementation under that same exact contract |
| `//replay:replay` | Build the replay binary with the library and standard library |

The negative control is tagged manual to keep it out of wildcard builds. A compiler launch error, failed dependency download or syntax failure does not count as the intended rejection. The script checks the returned goal name and rejects an unexpected success.

The replay produces 13,076 raw bytes. [expected.sha256](../replay/expected.sha256) records their digest. On hosts with Node, the script also compares the stream byte for byte with the browser catalog. Without Node, transfer the stream to a trusted development machine and check it there.

```sh
bazel-bin/replay/replay > /tmp/arcade.bin
node scripts/catalog.mjs --from /tmp/arcade.bin --check
```

After an intentional source change, remove `--check` to regenerate the catalog and digest. Review both before committing.

## Portable checks

```sh
npm test
npm run check:catalog
```

The second command temporarily removes the Rattle-only attributes and contract lines, compiles the same function bodies and replay loop with `rustc` and overflow checks enabled, and compares the resulting bytes and source to the published catalog. Rust cannot discharge the proof obligations. This path lets contributors catch stale output on macOS and other development machines.

Run all three browser engines locally with Node 22.12 or newer.

```sh
npm ci --ignore-scripts
npx playwright install chromium firefox webkit
npm run test:browser
ARCADE_BROWSER=firefox npm run test:browser
ARCADE_BROWSER=webkit npm run test:browser
```

[CI](../.github/workflows/checks.yml) runs the portable checks and browser tests. Native proof checking is a separate, trusted-checkout step. Do not share build caches with untrusted contributors or run arbitrary pull requests with a privileged Rattle runner.

## Limits

The finite game model, labels, illustrations, sound, file exports and JavaScript client sit outside the native proof. A proof covers the declared behavior under Rattle’s [assumptions and known holes](https://github.com/anthropics/rattle/blob/main/rattle/docs/THREAT_MODEL.md). The surface compiler, toolchain, build inputs, machine model and human specification all matter. Review the rules themselves before drawing conclusions about correctness.
