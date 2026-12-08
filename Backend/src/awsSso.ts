import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export const awsHexToken = z.string().regex(/^[0-9a-f]{64}$/);
export const awsHandoffCode = z.string().length(43).regex(/^[A-Za-z0-9_-]{43}$/);

const responseSchema = z.object({
  subject: z.string().regex(/^[1-9][0-9]*$/),
  signature: awsHexToken,
  session: awsHexToken,
});

export function awsSsoConfig() {
  const key = awsHexToken.safeParse(process.env.AWS_SSO_KEY);
  if (!key.success || !process.env.AWS_SSO_URL) return null;

  try {
    const base = new URL(process.env.AWS_SSO_URL);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
    if (base.protocol !== "https:" && !(base.protocol === "http:" && loopback)) return null;
    const accounts = z.record(z.string(), z.string().min(1))
      .parse(JSON.parse(process.env.AWS_SSO_ACCOUNT_LINKS ?? "{}"));
    return { base, key: key.data, accounts };
  } catch {
    return null;
  }
}

export const awsCodeChallenge = (verifier: string) =>
  createHash("sha256").update(verifier).digest("hex");

const sign = (key: string, message: string) =>
  createHmac("sha256", key).update(message).digest("hex");

export async function exchangeAwsCode(
  config: NonNullable<ReturnType<typeof awsSsoConfig>>,
  code: string,
  verifier: string,
): Promise<{ userId: string; session: string } | null> {
  try {
    const response = await fetch(new URL("/sso/tarasibale/exchange", config.base), {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-AWS-Signature": sign(config.key, `exchange:${code}:${verifier}`),
      },
      body: JSON.stringify({ code, verifier }),
      redirect: "error",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;

    const decoded = responseSchema.parse(await response.json());
    const expected = sign(config.key, `subject:${code}:${decoded.subject}:${decoded.session}`);
    if (!timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(decoded.signature, "hex"))) return null;
    const userId = Object.hasOwn(config.accounts, decoded.subject) ? config.accounts[decoded.subject] : null;
    return userId ? { userId, session: decoded.session } : null;
  } catch {
    return null;
  }
}

export async function awsSessionIsActive(config: NonNullable<ReturnType<typeof awsSsoConfig>>, session: string): Promise<boolean> {
  const response = await fetch(new URL("/sso/tarasibale/session", config.base), {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json", "X-AWS-Signature": sign(config.key, `session:${session}`) },
    body: JSON.stringify({ session }),
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 204) return true;
  if (response.status === 401) return false;
  throw new Error("AWS sign-in is temporarily unavailable.");
}
