import { Connection, Keypair, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from "@solana/web3.js";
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

async function scanAndClaim() {
    try {
        console.log("---------------------------------------------------");
        console.log("🕵️  Bob is initializing...");

        // FIRST SETUP BOB'S WALLET 

        const bobSecretKeyString = process.env.BOB_PRIVATE_KEY || "".trim(); 
        
        if (bobSecretKeyString.includes("PASTE_")) {
            console.error("❌ ERROR: You forgot to paste Bob's Private Key!");
            process.exit(1);
        }

        const bob = Keypair.fromSecretKey(bs58.decode(bobSecretKeyString));
        console.log(`✅ Bob's Wallet Loaded: ${bob.publicKey.toBase58()}`);

        // SECOND INPUT EPHEMERAL KEY
        
        const detectedEphemeralPublicKeyString = process.env.EPHEMERAL_PUBLIC_KEY || "".trim(); 

        if (detectedEphemeralPublicKeyString.includes("PASTE_")) {
             console.error("❌ ERROR: You must paste the 'Ephemeral Public Key' here.");
             process.exit(1);
        }

        const ephemeralPubkey = new PublicKey(detectedEphemeralPublicKeyString);
        console.log(`🔑 Using Ephemeral Key: ${ephemeralPubkey.toBase58()}`);

        // --- 3. DECRYPT STEALTH ADDRESS ---
        
        // Shared Secret = Bob Private Key + Alice Ephemeral Public Key
        const sharedSecret = getSharedSecret(bob.secretKey, ephemeralPubkey.toBytes());
        
        const stealthKeypair = deriveStealthKeypair(sharedSecret);
        console.log(`🔓 Decrypted Stealth Address: ${stealthKeypair.publicKey.toBase58()}`);

        // --- 4. CHECK BALANCE ---
        
        const balance = await connection.getBalance(stealthKeypair.publicKey);
        console.log(`💰 Stealth Balance: ${balance / LAMPORTS_PER_SOL} SOL`);

        if (balance > 0) {
            console.log("💸 Funds found! Sweeping to main wallet...");
            
            // --- 5. SWEEP FUNDS ---
            
            const transaction = new Transaction().add(
                SystemProgram.transfer({
                    fromPubkey: stealthKeypair.publicKey,
                    toPubkey: bob.publicKey,
                    lamports: balance - 5000, // Fee düşüldü
                })
            );
            
            const signature = await connection.sendTransaction(transaction, [stealthKeypair], {
                skipPreflight: true,
                preflightCommitment: "confirmed"
            });
            console.log(`🎉 Funds Claimed! Tx: https://explorer.solana.com/tx/${signature}?cluster=devnet`);
        } else {
            console.log("⚠️ This stealth wallet is empty.");
            console.log("Possible reasons:");
            console.log("1. Wrong Ephemeral Key pasted.");
            console.log("2. Funds were already claimed.");
        }
        console.log("---------------------------------------------------");

    } catch (e) {
        console.error("❌ ERROR:", e);
    }
}

scanAndClaim();