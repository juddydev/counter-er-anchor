/**
 * er-sc tests — @solana/kit only (tx build, blockhash, sign, send).
 * Build: pipe(createTransactionMessage, setFeePayer, setLifetimeUsingBlockhash, appendInstructions).
 * Sign: createKeyPairSignerFromBytes + signTransaction. Send: rpc.sendTransaction(base64).
 * @see privy-er-demo/src/app/page.tsx buildTx(), sendToBase/sendToER
 * @see privy-er-demo/src/lib/er-counter.ts getBlockhashForAccounts(), create*Ix()
 */
import {
  pipe,
  createTransactionMessage,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  appendTransactionMessageInstructions,
  compileTransaction,
  type Instruction,
  createSolanaRpc,
  createKeyPairSignerFromBytes,
  signTransaction,
  getBase64EncodedWireTransaction,
} from "@solana/kit";
import * as path from "path";
import * as os from "os";
import * as fs from "fs";
import {
  baseRpc,
  erRpc,
  getCounterPDA,
  fetchCounter,
} from "./lib/er-counter";

if (!process.env.ANCHOR_PROVIDER_URL) {
  process.env.ANCHOR_PROVIDER_URL = "https://devnet-router.magicblock.app";
}
if (!process.env.ANCHOR_WALLET) {
  process.env.ANCHOR_WALLET = path.join(
    os.homedir(),
    ".config/solana/id.json"
  );
}

let signerPromise: ReturnType<typeof createKeyPairSignerFromBytes> | null = null;

async function getSigner() {
  if (!signerPromise) {
    const keypairBytes = new Uint8Array(
      JSON.parse(
        fs.readFileSync(process.env.ANCHOR_WALLET!, { encoding: "utf-8" })
      )
    );
    signerPromise = createKeyPairSignerFromBytes(keypairBytes);
  }
  return signerPromise;
}

/** Payer address (kit Address). Use in instructions; resolves from wallet keypair. */
export async function getPayerAddress() {
  return (await getSigner()).address;
}

/**
 * Build transaction message with fee payer and blockhash (privy-er-demo buildTx).
 * When useGetBlockhashForAccounts: use getBlockhashForAccounts() (ER), else baseRpc.getLatestBlockhash().
 */
async function buildTx(
  instructions: Instruction[],
  useErRpc: boolean
) {
  const signer = await getSigner();
  let blockhashLifetime = null;

  if (useErRpc) {
    const counterPda = await getCounterPDA();
    // @ts-ignore
    const latestFromEr = await erRpc.getBlockhashForAccounts([counterPda]).send();
    blockhashLifetime = latestFromEr.value;
  } else {
    const latestFromBase = await baseRpc.getLatestBlockhash().send();
    blockhashLifetime = latestFromBase.value;
  }

  return pipe(
    createTransactionMessage({ version: 0 }),
    (tx) => setTransactionMessageFeePayer(signer.address, tx),
    (tx) => setTransactionMessageLifetimeUsingBlockhash(blockhashLifetime, tx),
    (tx) => appendTransactionMessageInstructions(instructions, tx)
  );
}

export type SendTransactionOptions = {
  /** Use erRpc for blockhash and sending. When true, getBlockhashForAccounts is used for ER. */
  useErRpc?: boolean;
};

/**
 * Send a transaction: build with kit → compile → sign with kit signer → base64 → rpc.sendTransaction.
 */
export async function sendTransaction(
  instructions: Instruction[],
  options?: SendTransactionOptions
): Promise<string> {
  const useErRpc = options?.useErRpc ?? false;
  const signer = await getSigner();
  const transaction = await buildTx(instructions, useErRpc);
  const compiled = compileTransaction(transaction);
  const signed = await signTransaction([signer.keyPair], compiled);
  const base64 = getBase64EncodedWireTransaction(signed);
  const rpc = useErRpc ? erRpc : baseRpc;
  const result = await rpc
    .sendTransaction(base64, { encoding: "base64", skipPreflight: true })
    .send();
  return typeof result === "string" ? result : (result as { value: string }).value;
}

export async function getCounterCount(rpc: ReturnType<typeof createSolanaRpc>): Promise<number> {
  const value = await fetchCounter(rpc);
  if (value == null) throw new Error("Counter account not found or invalid");
  return value;
}

export { getCounterPDA, fetchCounter };
export { baseRpc, erRpc, PROGRAM_ID, BASE_RPC_URL, ER_RPC_URL } from "./lib/er-counter";
