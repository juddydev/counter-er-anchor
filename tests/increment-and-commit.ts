import { expect } from "chai";
import { createIncrementAndCommitIx } from "./lib/er-counter";
import { sendTransaction, getCounterCount, getPayerAddress, erRpc } from "./setup";

describe("er-sc / incrementAndCommit", () => {
  it("increments and commits the counter", async () => {
    const before = await getCounterCount(erRpc);
    const payerAddress = await getPayerAddress();
    const ix = await createIncrementAndCommitIx(payerAddress);
    await sendTransaction([ix], { useErRpc: true });
    const after = await getCounterCount(erRpc);
    expect(after).to.equal(before + 1);
  });
}).timeout(10000);
