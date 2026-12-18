import { isPushServiceEndpoint } from "./push-endpoint";
// Web Push (RFC 8291 aes128gcm + RFC 8292 VAPID) on Web Crypto and fetch only,
// because the published server runs on Workers where the Node `web-push` package cannot load.
import { p256 } from "@noble/curves/nist.js";

export type PushDevice = { endpoint: string; p256dh: string; auth: string };
export class PushSendError extends Error {
  constructor(public statusCode: number, message: string) { super(message); }
}

const text = new TextEncoder();
function fromBase64Url(value: string): Uint8Array {
  const normalized = value.trim().replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "");
  const binary = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "="));
  return Uint8Array.from(binary, character => character.charCodeAt(0));
}
function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function join(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) { out.set(part, offset); offset += part.length; }
  return out;
}
const buffer = (bytes: Uint8Array) => bytes as unknown as BufferSource;

async function hkdf(salt: Uint8Array, secret: Uint8Array, info: Uint8Array, length: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", buffer(secret), "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: buffer(salt), info: buffer(info) }, key, length * 8));
}

/** Encrypts one message for one browser subscription (a single aes128gcm record). */
export async function encryptPushPayload(device: Pick<PushDevice, "p256dh" | "auth">, payload: string): Promise<Uint8Array> {
  const receiverPublic = fromBase64Url(device.p256dh);
  const authSecret = fromBase64Url(device.auth);
  if (receiverPublic.length !== 65 || receiverPublic[0] !== 4 || authSecret.length < 16) throw new PushSendError(410, "Inscrição inválida.");
  const pair = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const senderPublic = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey) as ArrayBuffer);
  const receiverKey = await crypto.subtle.importKey("raw", buffer(receiverPublic), { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: receiverKey }, pair.privateKey, 256));
  const input = await hkdf(authSecret, shared, join(text.encode("WebPush: info\0"), receiverPublic, senderPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const contentKey = await hkdf(salt, input, text.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdf(salt, input, text.encode("Content-Encoding: nonce\0"), 12);
  const key = await crypto.subtle.importKey("raw", buffer(contentKey), "AES-GCM", false, ["encrypt"]);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: buffer(nonce) }, key, buffer(join(text.encode(payload), Uint8Array.of(2)))));
  return join(salt, Uint8Array.of(0, 0, 16, 0), Uint8Array.of(senderPublic.length), senderPublic, sealed);
}

/** Signed sender identity for one push service; the public key must be the one the browser subscribed with. */
export async function vapidAuthorization(endpoint: string, subject: string, privateKey: string, now = Date.now()): Promise<string> {
  const secret = fromBase64Url(privateKey);
  if (secret.length !== 32) throw new Error("A chave Web Push não tem o formato esperado.");
  const publicKey = p256.getPublicKey(secret, false);
  const jwk = { kty: "EC", crv: "P-256", d: toBase64Url(secret), x: toBase64Url(publicKey.slice(1, 33)), y: toBase64Url(publicKey.slice(33, 65)), ext: true };
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const header = toBase64Url(text.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claims = toBase64Url(text.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject })));
  const signature = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, buffer(text.encode(`${header}.${claims}`))));
  return `vapid t=${header}.${claims}.${toBase64Url(signature)}, k=${toBase64Url(publicKey)}`;
}

/** Sends one notification; throws PushSendError with the push service status when it is refused. */
export async function sendWebPush(device: PushDevice, payload: string, options: { ttl: number; subject: string; privateKey: string }): Promise<void> {
  if (!isPushServiceEndpoint(device.endpoint)) throw new PushSendError(410, "Destination is not a browser push service");
  const [body, authorization] = await Promise.all([encryptPushPayload(device, payload), vapidAuthorization(device.endpoint, options.subject, options.privateKey)]);
  const response = await fetch(device.endpoint, {
    method: "POST",
    headers: { Authorization: authorization, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: String(options.ttl), Urgency: "high" },
    body: buffer(body) as BodyInit,
  });
  if (!response.ok) throw new PushSendError(response.status, (await response.text().catch(() => "")).slice(0, 200));
}
