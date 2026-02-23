import { expect } from "chai";
import { createCommitIx } from "./lib/er-counter";
import { sendTransaction, getPayerAddress } from "./setup";

describe("er-sc / commit", () => {
  it("commits the counter account to the ER", async () => {
    const payerAddress = await getPayerAddress();
    const ix = await createCommitIx(payerAddress);
    const sig = await sendTransaction([ix], { useErRpc: true });
    expect(sig).to.be.a("string");
  });
}).timeout(10000);
