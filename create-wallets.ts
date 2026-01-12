import { Keypair } from "@solana/web3.js";
import bs58 from "bs58";

// Generating two fresh keypairs for testing
const alice = Keypair.generate();
const bob = Keypair.generate();

console.log("=================================================");
console.log("COPY & PASTE THE VALUES BELOW INTO YOUR FILES:");
console.log("=================================================\n");

console.log("👩 ALICE (The Sender):");
console.log("---------------------------");
console.log("Public Key (Address):  ", alice.publicKey.toBase58());
console.log("Private Key (Secret):  ", bs58.encode(alice.secretKey)); 
// ^ Copy this Private Key into 'alice.ts'

console.log("\n👨 BOB (The Receiver):");
console.log("---------------------");
console.log("Public Key (Address):  ", bob.publicKey.toBase58()); 
// ^ Copy this Public Key into 'alice.ts'
console.log("Private Key (Secret):  ", bs58.encode(bob.secretKey));
// ^ Copy this Private Key into 'bob.ts'

console.log("\n=================================================");
console.log("⚠️  IMPORTANT: Alice needs funds (SOL) to pay for gas.");
console.log(`Please airdrop Devnet SOL to: ${alice.publicKey.toBase58()}`);
console.log("Command: solana airdrop 1 " + alice.publicKey.toBase58());
console.log("Or visit: https://faucet.solana.com/");
console.log("=================================================");