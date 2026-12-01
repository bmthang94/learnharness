import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { build } from "esbuild";

test("the production coding backend bundle has no runtime imports for host execution", async () => {
  const { metafile } = await build({
    entryPoints: [fileURLToPath(new URL("../src/backend.ts", import.meta.url))],
    bundle: true, platform: "node", format: "cjs", write: false, metafile: true,
  });
  assert.deepEqual(Object.values(metafile.outputs).flatMap(output => output.imports), []);
});
