import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Existing Lab proofs authenticate through the plaintext header double
    // (`x-organization-id` / `x-lab-actor-id`). That path is disabled by
    // default; it is only honored when the explicit Lab flag is on AND the
    // process is running in a Lab/test environment. Vitest already sets
    // NODE_ENV=test, so enabling the flag here keeps the header-based RLS
    // proofs green without ever making the header path reachable in production.
    env: {
      LAB_TRUST_HEADER_IDENTITY: 'true',
    },
  },
});
