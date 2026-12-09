import crypto from "crypto";
import { Registration } from "../models/Registration";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomCode(length: number): string {
  let out = "";
  const bytes = crypto.randomBytes(length);
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}

/**
 * Generates a unique readable registration ID like "TF27-8K3A9".
 */
export async function generateRegistrationId(slug: string): Promise<string> {
  const letters = slug
    .replace(/[^a-z0-9]/gi, "")
    .toUpperCase()
    .slice(0, 4);
  const prefix = letters.length >= 2 ? letters : "EVT";

  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = `${prefix}-${randomCode(5)}`;
    const exists = await Registration.exists({ registrationId: candidate });
    if (!exists) {
      return candidate;
    }
  }

  return `${prefix}-${randomCode(7)}`;
}
