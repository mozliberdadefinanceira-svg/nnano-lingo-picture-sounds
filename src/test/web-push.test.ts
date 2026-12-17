import { describe, expect, it } from "vitest";
import { p256 } from "@noble/curves/nist.js";
import { encryptPushPayload, vapidAuthorization } from "@/lib/web-push.server";

const b64 = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64url");
const raw = (value: string) => new Uint8Array(Buffer.from(value, "base64url"));
const enc = new TextEncoder();
async function hkdf(salt: Uint8Array, secret: Uint8Array, info: Uint8Array, length: number) {
  const key = await crypto.subtle.importKey("raw", secret as BufferSource, "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: salt as BufferSource, info: info as BufferSource }, key, length * 8));
}

describe("envio Web Push sem dependências de Node", () => {
  it("o aparelho consegue abrir a mensagem cifrada", async () => {
    const browser = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
    const browserPublic = new Uint8Array(await crypto.subtle.exportKey("raw", browser.publicKey) as ArrayBuffer);
    const auth = crypto.getRandomValues(new Uint8Array(16));
    const message = JSON.stringify({ title: "Nova conta criada", body: "Olá" });
    const body = await encryptPushPayload({ p256dh: b64(browserPublic), auth: b64(auth) }, message);

    const salt = body.slice(0, 16);
    expect([...body.slice(16, 21)]).toEqual([0, 0, 16, 0, 65]);
    const senderPublic = body.slice(21, 86);
    const senderKey = await crypto.subtle.importKey("raw", senderPublic as BufferSource, { name: "ECDH", namedCurve: "P-256" }, false, []);
    const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: senderKey }, browser.privateKey, 256));
    const info = new Uint8Array([...enc.encode("WebPush: info\0"), ...browserPublic, ...senderPublic]);
    const input = await hkdf(auth, shared, info, 32);
    const key = await crypto.subtle.importKey("raw", (await hkdf(salt, input, enc.encode("Content-Encoding: aes128gcm\0"), 16)) as BufferSource, "AES-GCM", false, ["decrypt"]);
    const nonce = await hkdf(salt, input, enc.encode("Content-Encoding: nonce\0"), 12);
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: nonce as BufferSource }, key, body.slice(86) as BufferSource));
    expect(plain.at(-1)).toBe(2);
    expect(new TextDecoder().decode(plain.slice(0, -1))).toBe(message);
  });

  it("a identificação do remetente é assinada com a chave da app e vale para o serviço do aparelho", async () => {
    const secret = new Uint8Array(32).fill(7);
    const header = await vapidAuthorization("https://fcm.googleapis.com/fcm/send/abc", "mailto:teste@example.com", b64(secret), 1_800_000_000_000);
    const match = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/.exec(header);
    if (!match) throw new Error("Unexpected header");
    const [, head = "", claims = "", signature = "", publicKey = ""] = match;
    expect(publicKey).toBe(b64(p256.getPublicKey(secret, false)));
    expect(JSON.parse(Buffer.from(claims, "base64url").toString())).toEqual({ aud: "https://fcm.googleapis.com", exp: 1_800_043_200, sub: "mailto:teste@example.com" });
    const key = await crypto.subtle.importKey("raw", raw(publicKey) as BufferSource, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    expect(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, raw(signature) as BufferSource, enc.encode(`${head}.${claims}`) as BufferSource)).toBe(true);
  });
});
