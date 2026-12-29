import { createHash } from "node:crypto";

/**
 * Whether the password is in the Have I Been Pwned list. Only the first 5 characters of its hash leave the site.
 * An unreachable service counts as "not leaked", so that it cannot stop people from signing up.
 */
export async function isLeaked(password: string) {
  const hash = createHash("sha1").update(password).digest("hex").toUpperCase();
  try {
    const response = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, {
      // Padding hides the size of the answer. Its made-up rows have a count of 0.
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(2000),
    });
    if (!response.ok) throw new Error(`status ${response.status}`);
    const rows = (await response.text()).split(/\r?\n/);
    return rows.some((row) => row.startsWith(`${hash.slice(5)}:`) && !row.endsWith(":0"));
  } catch (error) {
    console.error("Checking for a leaked password failed:", error);
    return false;
  }
}
