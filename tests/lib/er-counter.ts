/**
 * er-sc counter client using @solana/kit (Instruction, getProgramDerivedAddress, etc.).
 * Mirrors privy-er-demo/src/lib/er-counter.ts; program ID is er-sc (5zHLbLB9...).
 */
import {
  address,
  getProgramDerivedAddress,
  type Address,
  type Instruction,
  createSolanaRpc,
  AccountRole,
} from "@solana/kit";
import { SYSTEM_PROGRAM_ADDRESS } from "@solana-program/system";
import {
  DELEGATION_PROGRAM_ID,
  delegationRecordPdaFromDelegatedAccount,
  delegationMetadataPdaFromDelegatedAccount,
  delegateBufferPdaFromDelegatedAccountAndOwnerProgram,
  MAGIC_CONTEXT_ID,
  MAGIC_PROGRAM_ID,
} from "@magicblock-labs/ephemeral-rollups-kit";

export const BASE_RPC_URL =
  process.env.ANCHOR_BASE_RPC_URL ??
  "https://api.devnet.solana.com";
export const ER_RPC_URL =
  process.env.ANCHOR_PROVIDER_URL ??
  "https://devnet-as.magicblock.app";

export const baseRpc = createSolanaRpc(BASE_RPC_URL);
export const erRpc = createSolanaRpc(ER_RPC_URL);
/** @deprecated Use baseRpc or erRpc. Kept for backward compat. */
export const rpc = baseRpc;

// ─── Program & constants ─────────────────────────────────────────────────────
export const PROGRAM_ID = address(
  "3iw5owH1CyNMvkQZ1nXfCEEYkCMnmvFATBsiVZ8k41Zh"
);

const COUNTER_SEED = "counter";

// ─── Anchor discriminators ───────────────────────────────────────────────────
const DISC = {
  initialize: new Uint8Array([175, 175, 109, 31, 13, 152, 155, 237]),
  increment: new Uint8Array([11, 18, 104, 9, 104, 174, 59, 33]),
  delegate: new Uint8Array([90, 147, 75, 178, 85, 88, 4, 137]),
  commit: new Uint8Array([223, 140, 142, 165, 229, 208, 156, 74]),
  undelegate: new Uint8Array([131, 148, 180, 198, 91, 104, 42, 238]),
  increment_and_commit: new Uint8Array([1, 27, 135, 183, 234, 124, 35, 207]),
  increment_and_undelegate: new Uint8Array([
    221, 12, 62, 164, 172, 218, 159, 199,
  ]),
};

export async function getCounterPDA(): Promise<Address> {
  const [pda] = await getProgramDerivedAddress({
    programAddress: PROGRAM_ID,
    seeds: [COUNTER_SEED],
  });
  return pda;
}

export async function createInitializeIx(
  payer: Address
): Promise<Instruction> {
  const counterPda = await getCounterPDA();
  return {
    programAddress: PROGRAM_ID,
    accounts: [
      { address: counterPda, role: AccountRole.WRITABLE },
      { address: payer, role: AccountRole.WRITABLE_SIGNER },
      { address: SYSTEM_PROGRAM_ADDRESS, role: AccountRole.READONLY },
    ],
    data: DISC.initialize,
  };
}

export async function createIncrementIx(): Promise<Instruction> {
  const counterPda = await getCounterPDA();
  return {
    programAddress: PROGRAM_ID,
    accounts: [{ address: counterPda, role: AccountRole.WRITABLE }],
    data: DISC.increment,
  };
}

export async function createDelegateIx(
  payer: Address,
  _isLocalnet = false
): Promise<Instruction> {
  const counterPda = await getCounterPDA();
  const bufferPda = await delegateBufferPdaFromDelegatedAccountAndOwnerProgram(counterPda, PROGRAM_ID);
  const delegationRecordPda_ = await delegationRecordPdaFromDelegatedAccount(counterPda);
  const delegationMetadataPda_ = await delegationMetadataPdaFromDelegatedAccount(counterPda);

  return {
    programAddress: PROGRAM_ID,
    accounts: [
      { address: payer, role: AccountRole.READONLY_SIGNER },
      { address: bufferPda, role: AccountRole.WRITABLE },
      { address: delegationRecordPda_, role: AccountRole.WRITABLE },
      { address: delegationMetadataPda_, role: AccountRole.WRITABLE },
      { address: counterPda, role: AccountRole.WRITABLE },
      { address: PROGRAM_ID, role: AccountRole.READONLY },
      { address: DELEGATION_PROGRAM_ID, role: AccountRole.READONLY },
      { address: SYSTEM_PROGRAM_ADDRESS, role: AccountRole.READONLY },
    ],
    data: DISC.delegate,
  };
}

export async function createCommitIx(payer: Address): Promise<Instruction> {
  const counterPda = await getCounterPDA();
  return {
    programAddress: PROGRAM_ID,
    accounts: [
      { address: payer, role: AccountRole.WRITABLE_SIGNER },
      { address: counterPda, role: AccountRole.WRITABLE },
      { address: MAGIC_PROGRAM_ID, role: AccountRole.READONLY },
      { address: MAGIC_CONTEXT_ID, role: AccountRole.WRITABLE },
    ],
    data: DISC.commit,
  };
}

export async function createUndelegateIx(payer: Address): Promise<Instruction> {
  const counterPda = await getCounterPDA();
  return {
    programAddress: PROGRAM_ID,
    accounts: [
      { address: payer, role: AccountRole.WRITABLE_SIGNER },
      { address: counterPda, role: AccountRole.READONLY_SIGNER },
      { address: MAGIC_PROGRAM_ID, role: AccountRole.READONLY },
      { address: MAGIC_CONTEXT_ID, role: AccountRole.READONLY },
    ],
    data: DISC.undelegate,
  };
}

export async function createIncrementAndCommitIx(
  payer: Address
): Promise<Instruction> {
  const counterPda = await getCounterPDA();
  return {
    programAddress: PROGRAM_ID,
    accounts: [
      { address: payer, role: AccountRole.WRITABLE_SIGNER },
      { address: counterPda, role: AccountRole.READONLY_SIGNER },
      { address: MAGIC_PROGRAM_ID, role: AccountRole.READONLY },
      { address: MAGIC_CONTEXT_ID, role: AccountRole.WRITABLE },
    ],
    data: DISC.increment_and_commit,
  };
}

export async function createIncrementAndUndelegateIx(
  payer: Address
): Promise<Instruction> {
  const counterPda = await getCounterPDA();
  return {
    programAddress: PROGRAM_ID,
    accounts: [
      { address: payer, role: AccountRole.WRITABLE_SIGNER },
      { address: counterPda, role: AccountRole.READONLY_SIGNER },
      { address: MAGIC_PROGRAM_ID, role: AccountRole.READONLY },
      { address: MAGIC_CONTEXT_ID, role: AccountRole.READONLY },
    ],
    data: DISC.increment_and_undelegate,
  };
}

export async function fetchCounter(
  rpcClient: ReturnType<typeof createSolanaRpc>
): Promise<number | null> {
  const counterPda = await getCounterPDA();
  const account = await rpcClient
    .getAccountInfo(counterPda, { encoding: "base64" })
    .send();
  if (!account.value) return null;
  const data = Buffer.from(account.value.data[0], "base64");
  const count = data.readBigUInt64LE(8);
  return Number(count);
}

export async function isDelegated(): Promise<boolean> {
  const counterPda = await getCounterPDA();
  // @ts-ignore
  const account = await erRpc.getDelegationStatus(counterPda).send();
  return account.isDelegated ?? false;
}