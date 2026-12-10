import { describe, it, expect } from 'vitest';
import { buildResults, secretEquals } from '../functions/lib/results';

const people = [
  { id: 1, name: 'Anna', google_email: 'anna@x.com' },
  { id: 2, name: 'Ben', google_email: 'ben@x.com' },
  { id: 3, name: 'Kid Carl', google_email: null },
];
// Anna gives to Ben, Ben gives to Carl, Carl gives to Anna.
const pairs = [
  { giverId: 1, receiverId: 2 },
  { giverId: 2, receiverId: 3 },
  { giverId: 3, receiverId: 1 },
];

describe('buildResults', () => {
  it('hides every santa until revealed', () => {
    expect(buildResults(people, pairs, false)).toEqual([
      { name: 'Anna', email: 'anna@x.com', secretSanta: { name: '', email: '' } },
      { name: 'Ben', email: 'ben@x.com', secretSanta: { name: '', email: '' } },
      { name: 'Kid Carl', email: '', secretSanta: { name: '', email: '' } },
    ]);
  });

  it('names each person’s giver once revealed, with empty emails for kids', () => {
    expect(buildResults(people, pairs, true)).toEqual([
      { name: 'Anna', email: 'anna@x.com', secretSanta: { name: 'Kid Carl', email: '' } },
      { name: 'Ben', email: 'ben@x.com', secretSanta: { name: 'Anna', email: 'anna@x.com' } },
      { name: 'Kid Carl', email: '', secretSanta: { name: 'Ben', email: 'ben@x.com' } },
    ]);
  });

  it('leaves the santa empty for someone nobody drew', () => {
    expect(buildResults(people, [], true)[0].secretSanta).toEqual({ name: '', email: '' });
  });
});

describe('secretEquals', () => {
  it('matches only the exact secret', async () => {
    expect(await secretEquals('237491', '237491')).toBe(true);
    expect(await secretEquals('237490', '237491')).toBe(false);
    expect(await secretEquals('', '237491')).toBe(false);
    expect(await secretEquals('237491', undefined)).toBe(false);
  });
});
