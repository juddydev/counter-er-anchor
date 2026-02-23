import { expect } from "chai";
import { createInitializeIx, isDelegated } from "./lib/er-counter";
import { sendTransaction, getCounterCount, getPayerAddress, baseRpc } from "./setup";

describe("er-sc / initialize", () => {
  it("initializes the counter at 0", async () => {
    const isDelegatedResult = await isDelegated();

    expect(isDelegatedResult).to.be.false;

    const payerAddress = await getPayerAddress();
    const ix = await createInitializeIx(payerAddress);
    await sendTransaction([ix]);

    const count = await getCounterCount(baseRpc);
    expect(count).to.equal(0);
  });
});
