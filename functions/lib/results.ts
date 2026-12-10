// The results list for the "guess your santa" game (GET /api/results).
// For each participant: who their Secret Santa is (the giver whose receiver is this person).
// Until the admin reveals the results, every secretSanta is empty.

export interface ResultsPerson {
  id: number;
  name: string;
  google_email: string | null;
}

export interface Pair {
  giverId: number;
  receiverId: number;
}

export interface ResultsEntry {
  name: string;
  email: string;
  secretSanta: { name: string; email: string };
}

export function buildResults(people: ResultsPerson[], pairs: Pair[], revealed: boolean): ResultsEntry[] {
  const byId = new Map(people.map((p) => [p.id, p]));
  const santaOf = new Map<number, number>();
  if (revealed) for (const { giverId, receiverId } of pairs) santaOf.set(receiverId, giverId);
  return people.map((p) => {
    const santa = byId.get(santaOf.get(p.id) ?? -1);
    return {
      name: p.name,
      email: p.google_email ?? '',
      secretSanta: { name: santa?.name ?? '', email: santa?.google_email ?? '' },
    };
  });
}

/** Compares two secrets without leaking, through timing, how much of them matched. */
export async function secretEquals(given: string | undefined, expected: string | undefined): Promise<boolean> {
  if (!given || !expected) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(given)),
    crypto.subtle.digest('SHA-256', enc.encode(expected)),
  ]);
  const x = new Uint8Array(a);
  const y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
