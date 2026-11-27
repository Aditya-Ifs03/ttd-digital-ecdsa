const ALGO = { name: "ECDSA", namedCurve: "P-256" };
const SIGN_PARAMS = { name: "ECDSA", hash: "SHA-256" };
export const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
export const toB64 = (buf) => { const bytes = new Uint8Array(buf); let bin = ""; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]); return btoa(bin); };
export const fromB64 = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
export const b64urlToHex = (b64url) => toHex(fromB64(b64url.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (b64url.length % 4)) % 4)));
const toPem = (buf, label) => `-----BEGIN ${label}-----\n${toB64(buf).match(/.{1,64}/g).join("\n")}\n-----END ${label}-----\n`;
const fromPem = (pem) => fromB64(pem.replace(/-----[^-]+-----|\s/g, ""));
export async function generateKeyPair() {
  const kp = await crypto.subtle.generateKey(ALGO, true, ["sign", "verify"]);
  const privatePem = toPem(await crypto.subtle.exportKey("pkcs8", kp.privateKey), "PRIVATE KEY");
  const publicPem = toPem(await crypto.subtle.exportKey("spki", kp.publicKey), "PUBLIC KEY");
  const jwk = await crypto.subtle.exportKey("jwk", kp.publicKey);
  return { privatePem, publicPem, Q: { x: b64urlToHex(jwk.x), y: b64urlToHex(jwk.y) } };
}
export const importPrivateKey = (pem) => crypto.subtle.importKey("pkcs8", fromPem(pem), ALGO, false, ["sign"]);
export const importPublicKey = (pem) => crypto.subtle.importKey("spki", fromPem(pem), ALGO, true, ["verify"]);
export async function publicKeyInfo(pem) { const key = await importPublicKey(pem); const jwk = await crypto.subtle.exportKey("jwk", key); return { x: b64urlToHex(jwk.x), y: b64urlToHex(jwk.y) }; }
export async function sha256(bytes) { const d = await crypto.subtle.digest("SHA-256", bytes); return { hex: toHex(d), base64: toB64(d) }; }
export async function signDocument(fileBytes, fileName, privatePem, publicPem, signerName) {
  const key = await importPrivateKey(privatePem);
  const sig = new Uint8Array(await crypto.subtle.sign(SIGN_PARAMS, key, fileBytes));
  const digest = await sha256(fileBytes);
  return { version: 1, algorithm: "ECDSA", curve: "P-256 (secp256r1)", hash: "SHA-256",
    document: { name: fileName, size: fileBytes.byteLength, sha256: digest.hex },
    signature: { r: toHex(sig.slice(0, 32)), s: toHex(sig.slice(32, 64)), base64: toB64(sig) },
    signer: { name: signerName, publicKey: publicPem }, timestamp: new Date().toISOString() };
}
export async function verifyDocument(fileBytes, sigJson, publicPem) {
  const key = await importPublicKey(publicPem);
  const sig = fromB64(sigJson.signature.base64);
  const valid = await crypto.subtle.verify(SIGN_PARAMS, key, sig, fileBytes);
  const digest = await sha256(fileBytes);
  return { valid, recomputedHash: digest.hex, originalHash: sigJson.document.sha256, hashMatch: digest.hex === sigJson.document.sha256 };
}

export function downloadText(content, filename, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
