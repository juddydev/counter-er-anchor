import { expect } from "chai";
import { createUndelegateIx, isDelegated } from "./lib/er-counter";
import { sendTransaction, getPayerAddress } from "./setup";

describe("er-sc / undelegate", () => {
  it("undelegates the counter account", async () => {
    const isDelegatedResult = await isDelegated();
    expect(isDelegatedResult).to.be.true;
    const payerAddress = await getPayerAddress();
    const ix = await createUndelegateIx(payerAddress);
    await sendTransaction([ix], { useErRpc: true });
    const isDelegatedResultAfter = await isDelegated();
    expect(isDelegatedResultAfter).to.be.false;
  });
}).timeout(10000);
