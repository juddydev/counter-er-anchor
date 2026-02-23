# er-sc tests

Tests use **@solana/kit** only: transaction building, instructions, keypair (createKeyPairSignerFromBytes), signing (signTransaction), and sending (rpc.sendTransaction with base64).

- **`../privy-er-demo/src/lib/er-counter.ts`** — `create*Ix()`, `getCounterPDA()`, `getBlockhashForAccounts()`, `fetchCounter()`, Anchor discriminators, account roles.
- **`../privy-er-demo/src/app/page.tsx`** — `buildTx()` (pipe: createTransactionMessage → setFeePayer → setLifetimeUsingBlockhash → appendInstructions), then compile + encode + sign + send.

## Test order and account ownership

The **counter** PDA is a single on-chain account. After you run **delegate**, it is “delegated” (ownership is transferred to the delegation program). While delegated:

- **increment**, **commit**, **incrementAndCommit**, and **undelegate** will fail with `AccountOwnedByWrongProgram` (counter owned by `DELeGGvXp...`, program expects `5zHLbLB9...`).

Run **undelegate** to return the counter to the er-sc program, then you can run the other instructions again.

## Recommended order

**Full run (all tests):**
```bash
yarn test
```
File order is alphabetical, so: commit → delegate → increment-and-commit → increment-and-undelegate → increment → initialize → undelegate. For a clean run, use the sequence below.

**Single-file runs (correct sequence):**

1. **Initialize** (creates counter owned by er-sc):
   ```bash
   yarn run ts-mocha -p ./tsconfig.json -t 1000000 "tests/initialize.ts"
   ```

2. **Increment / commit / incrementAndCommit** (counter must be owned by er-sc):
   ```bash
   yarn run ts-mocha -p ./tsconfig.json -t 1000000 "tests/increment.ts"
   yarn run ts-mocha -p ./tsconfig.json -t 1000000 "tests/commit.ts"
   yarn run ts-mocha -p ./tsconfig.json -t 1000000 "tests/increment-and-commit.ts"
   ```

3. **Delegate** (counter becomes owned by delegation program):
   ```bash
   yarn run ts-mocha -p ./tsconfig.json -t 1000000 "tests/delegate.ts"
   ```

4. **Undelegate** (counter returns to er-sc; required before step 2 again):
   ```bash
   yarn run ts-mocha -p ./tsconfig.json -t 1000000 "tests/undelegate.ts"
   yarn run ts-mocha -p ./tsconfig.json -t 1000000 "tests/increment-and-undelegate.ts"
   ```

If **increment** or **increment-and-commit** fails with `AccountOwnedByWrongProgram`, run **undelegate** first, then retry.
