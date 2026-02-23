import { expect } from "chai";
import { createIncrementAndUndelegateIx } from "./lib/er-counter";
import { sendTransaction, getCounterCount, getPayerAddress, erRpc } from "./setup";

describe("er-sc / incrementAndUndelegate", () => {
  it("increments and undelegates the counter", async () => {
    const before = await getCounterCount(erRpc);
    const payerAddress = await getPayerAddress();
    const ix = await createIncrementAndUndelegateIx(payerAddress);
    await sendTransaction([ix], { useErRpc: true });
    const after = await getCounterCount(erRpc);
    expect(after).to.equal(before + 1);
  });
}).timeout(10000);
