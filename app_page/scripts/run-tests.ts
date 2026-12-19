/**
 * Single entry point for the domain + auth test suites: `npm test` (runs via tsx).
 *
 * The suites report each failing case with console.error('❌ ...') and keep going, so on
 * their own they always exit 0. This runner counts those failure lines and sets a non-zero
 * exit code so CI and `npm test` actually fail when a case fails.
 */
let failures = 0;
const originalError = console.error.bind(console);
console.error = (...args: unknown[]) => {
  if (typeof args[0] === 'string' && args[0].includes('❌')) failures += 1;
  originalError(...args);
};

const suites: Array<[name: string, load: () => Promise<unknown>]> = [
  ['domain', () => import('../src/domain/tournament/__tests__/runTests')],
  ['auth', () => import('../src/auth/__tests__/auth.test')],
];

for (const [name, load] of suites) {
  console.log(`\n=== ${name} suite ===`);
  try {
    await load(); // each suite runs on import
  } catch (err) {
    failures += 1;
    originalError(`❌ ${name} suite crashed:`, err);
  }
}

console.log(failures === 0 ? '\n✅ All test suites passed.' : `\n❌ ${failures} test case(s) failed.`);
// Firebase SDK handles (initialised by src/firebase.ts) keep the event loop alive; exit explicitly.
process.exit(failures === 0 ? 0 : 1);
