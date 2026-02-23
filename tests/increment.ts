import { expect } from "chai";
import { createIncrementIx, erRpc, isDelegated } from "./lib/er-counter";
import { sendTransaction, getCounterCount, baseRpc } from "./setup";

describe("er-sc / increment", () => {
  it("increments the counter", async () => {

    const before = await getCounterCount(baseRpc);

    const ix = await createIncrementIx();
    
    const isDelegatedResult = await isDelegated();

    console.log(`isDelegatedResult: ${isDelegatedResult}`);

    await sendTransaction([ix], { useErRpc: isDelegatedResult });

    const after = await getCounterCount(isDelegatedResult ? erRpc : baseRpc);

    expect(after).to.equal(before + 1);
  });

  it("increments multiple times", async () => {
    const isDelegatedResult = await isDelegated();
    const rpc = isDelegatedResult ? erRpc : baseRpc;

    const before = await getCounterCount(rpc);

    const n = 2;
    for (let i = 0; i < n; i++) {
      const ix = await createIncrementIx();
      await sendTransaction([ix], { useErRpc: isDelegatedResult });
    }
    const after = await getCounterCount(rpc);
    expect(after).to.equal(before + n);
  });
});
