import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import { deriveStealthKeypair, getSharedSecret } from "./utils";
import * as dotenv from "dotenv";
import bs58 from "bs58";

dotenv.config();

// RPC Connection
const rpcUrl = process.env.HELIUS_RPC_URL ? process.env.HELIUS_RPC_URL.trim() : "";
if (!rpcUrl.startsWith("http")) {
    console.error("❌ ERROR: RPC URL is invalid or missing in .env file.");
    process.exit(1);
}
const connection = new Connection(rpcUrl, "confirmed");

async function main() {
    try {
        // --- 1. SETUP WALLETS ---
        
        // Alice (Sender)
        const aliceSecretKeyString = process.env.ALICE_PRIVATE_KEY ||"".trim();
        const alice = Keypair.fromSecretKey(bs58.decode(aliceSecretKeyString)); 
        
        // Bob (Receiver)
        const bobPublicKeyString = process.env.BOB_PUBLIC_KEY || "".trim();
        const bobPublicKey = new PublicKey(bobPublicKeyString);
        const bobPublicKeyBytes = bobPublicKey.toBytes();

        console.log("👻 Ghost Pay Starting...");
        console.log(`Alice's Address: ${alice.publicKey.toBase58()}`);

        // --- 2. PRIVACY CALCULATIONS ---
        
        const ephemeralKeypair = Keypair.generate();
        // IMPORTANT: Since we aren't using Memo, you MUST copy this key manually!
        console.log("\n🔑 Ephemeral Public Key (COPY THIS):", ephemeralKeypair.publicKey.toBase58());
        console.log("----------------------------------------------------------------");

        const sharedSecret = getSharedSecret(ephemeralKeypair.secretKey, bobPublicKeyBytes);
        const stealthKeypair = deriveStealthKeypair(sharedSecret);
        const stealthAddress = stealthKeypair.publicKey;
        console.log("📍 Generated Stealth Address:", stealthAddress.toBase58());

        // --- 3. BUILD TRANSACTION ---
        
        const transaction = new Transaction();

        // A: Transfer SOL to Stealth Address
        // We removed the Memo instruction to guarantee success.
        transaction.add(
            SystemProgram.transfer({
                fromPubkey: alice.publicKey,
                toPubkey: stealthAddress,
                lamports: 0.1 * LAMPORTS_PER_SOL, 
            })
        );

        // --- 4. SEND TRANSACTION ---
        
        const signature = await connection.sendTransaction(transaction, [alice], { 
            skipPreflight: true, 
            preflightCommitment: "confirmed"
        });
        
        console.log(`\n✅ Transaction Sent Successfully!`);
        console.log(`🔗 Explorer: https://explorer.solana.com/tx/${signature}?cluster=devnet`);
        console.log("\n⚠️  NEXT STEP: Copy the 'Ephemeral Public Key' above and paste it into 'bob.ts'");
        
    } catch (error) {
        console.error("❌ ERROR:", error);
    }
}

main();