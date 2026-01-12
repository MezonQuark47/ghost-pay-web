import * as nacl from "tweetnacl";
import { Keypair } from "@solana/web3.js";
import { sha256 } from "js-sha256"; 
// @ts-ignore
import * as ed2curve from "ed2curve";

// ECDH (Elliptic Curve Diffie-Hellman) Logic
export const getSharedSecret = (privateKey: Uint8Array, publicKey: Uint8Array): Uint8Array => {
    // CRITICAL FIX:
    // We must convert Solana keys (Ed25519) to Encryption keys (Curve25519).
    // Without this conversion, Alice and Bob will calculate different "Shared Secrets,"
    // leading to different stealth addresses (and the "Empty Wallet" error).
    
    const curvePrivateKey = ed2curve.convertSecretKey(privateKey);
    const curvePublicKey = ed2curve.convertPublicKey(publicKey);

    if (!curvePrivateKey || !curvePublicKey) {
        throw new Error("Key conversion failed. Invalid keys provided.");
    }

    // Now the math is consistent on both sides:
    return nacl.box.before(curvePublicKey, curvePrivateKey);
};

// Derive a new Stealth Keypair from the Shared Secret
export const deriveStealthKeypair = (sharedSecret: Uint8Array): Keypair => {
    // Use the Shared Secret as a seed to generate a deterministic wallet
    const seed = Uint8Array.from(sha256.array(sharedSecret)).slice(0, 32);
    return Keypair.fromSeed(seed);
};