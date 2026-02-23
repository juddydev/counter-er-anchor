import { expect } from "chai";
import { createDelegateIx } from "./lib/er-counter";
import { sendTransaction, getPayerAddress } from "./setup";

describe("er-sc / delegate", () => {
  it("delegates the counter PDA to the delegation program", async () => {
    const payerAddress = await getPayerAddress();
    const ix = await createDelegateIx(payerAddress);
    const sig = await sendTransaction([ix]);
    expect(sig).to.be.a("string");
  });
}).timeout(10000);
