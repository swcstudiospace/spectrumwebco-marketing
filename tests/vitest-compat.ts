// Vitest compatibility shim for Rstest (Wave 3 step 6).
//
// Test files import from "vitest". Under Rstest, rstest.config.ts aliases the
// "vitest" module to this file, so the suite runs without editing test files.
// Under Vitest nothing changes: the real "vitest" module is used and this file
// is never imported.
//
// @rstest/core 0.12.6 exports `rs` (not `vi`); the API surface is the same
// (`fn`, `spyOn`, `mock`, `mocked`, `doMock`, `hoisted`, `stubEnv`, `stubGlobal`,
// fake timers, `waitFor`, ...). `vi` below is the same object, so every `vi.*`
// call site behaves identically under both runners.
//
// The shim is a test helper only: production code must not import it.
import { rs } from "@rstest/core";

export {
  afterAll,
  afterEach,
  assert,
  beforeAll,
  beforeEach,
  defineConfig,
  describe,
  expect,
  it,
  rs,
  rstest,
  test,
} from "@rstest/core";
export type { Mock, MockInstance } from "@rstest/core";

export const vi = rs;
export default rs;
