import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { probeImageProviders, generateMetaphorPlate } from './generate-metaphor-plate.mjs';

// 1. Probe with no keys -> available: false, recommends Track-A-Procedural + explicit degradation notice & setup hint
const none = probeImageProviders({});
assert.equal(none.available, false);
assert.equal(none.recommendedTrack, 'Track-A-Procedural');
assert.ok(typeof none.degradationNotice === 'string' && none.degradationNotice.includes('Track A'));
assert.ok(typeof none.setupHint === 'string' && none.setupHint.includes('~/.config/infograph/env'));

// 2. Probe with GEMINI_API_KEY -> selects gemini-image, supportsEdit: true, no degradation notice, never leaks key
const gem = probeImageProviders({ GEMINI_API_KEY: 'secret-test-key' });
assert.equal(gem.available, true);
assert.equal(gem.degradationNotice, null);
assert.equal(gem.setupHint, null);
assert.equal(gem.selectedProvider, 'gemini-image');
assert.equal(gem.supportsEdit, true);
assert.equal(gem.recommendedTrack, 'Track-B-CleanPlate');
assert.ok(!JSON.stringify(gem).includes('secret-test-key'));

// 3. Mocked Gemini generate + edit round-trip (zero network)
const dir = await mkdtemp(join(tmpdir(), 'vmi-gen-plate-'));
try {
  const fakePng = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13]);
  const calls = [];
  const mockFetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return {
      ok: true,
      json: async () => ({
        candidates: [{
          content: {
            parts: [{ inlineData: { mimeType: 'image/png', data: fakePng.toString('base64') } }]
          }
        }],
        usageMetadata: { promptTokenCount: 420, candidatesTokenCount: 1290, totalTokenCount: 1710 }
      })
    };
  };

  const out1 = join(dir, 'plate1.png');
  const r1 = await generateMetaphorPlate(
    { prompt: 'Orthographic dark studio cutaway', out: out1, aspect: '16:9' },
    { GEMINI_API_KEY: 'dummy-key' },
    mockFetch
  );
  assert.equal(r1.ok, true);
  assert.equal(r1.mode, 'generate');
  assert.equal(r1.bytes, fakePng.length);
  assert.equal(r1.usage?.totalTokenCount, 1710);
  assert.equal(calls[0].body.contents[0].parts.length, 1);

  const out2 = join(dir, 'plate2.png');
  const r2 = await generateMetaphorPlate(
    { edit: out1, prompt: 'Seal all valves and heal plinth', out: out2, aspect: '16:9' },
    { GEMINI_API_KEY: 'dummy-key' },
    mockFetch
  );
  assert.equal(r2.ok, true);
  assert.equal(r2.mode, 'edit');
  assert.equal(calls[1].body.contents[0].parts.length, 2);
  assert.equal(calls[1].body.contents[0].parts[0].inlineData.mimeType, 'image/png');
  assert.deepEqual(await readFile(out2), fakePng);

  // 4. User-private env file fallback (~/.config/infograph/env style)
  const envFile = join(dir, 'user.env');
  await writeFile(envFile, 'export GEMINI_API_KEY="file-secret-key"\n');
  const fromFile = probeImageProviders({}, { loadFallback: true, envFiles: [envFile] });
  assert.equal(fromFile.available, true);
  assert.equal(fromFile.selectedProvider, 'gemini-image');
  assert.ok(!JSON.stringify(fromFile).includes('file-secret-key'));

  // 5. Explicit Vertex AI Express endpoint override routes to aiplatform.googleapis.com,
  //    while default AI Studio (including AQ. AI Studio keys) routes to generativelanguage.googleapis.com
  const defaultAq = probeImageProviders({ GEMINI_API_KEY: 'AQ.ai-studio-key' });
  assert.equal(defaultAq.providers['gemini-image'].endpoint, 'ai-studio');
  const vxProbe = probeImageProviders({ GEMINI_API_KEY: 'AQ.vertex-key', INFOGRAPH_GEMINI_ENDPOINT: 'vertex-express' });
  assert.equal(vxProbe.providers['gemini-image'].endpoint, 'vertex-express');
  const out3 = join(dir, 'plate3.png');
  await generateMetaphorPlate(
    { prompt: 'Vertex express test', out: out3, aspect: '16:9' },
    { GEMINI_API_KEY: 'AQ.vertex-key', INFOGRAPH_GEMINI_ENDPOINT: 'vertex-express' },
    mockFetch
  );
  assert.ok(calls[2].url.startsWith('https://aiplatform.googleapis.com/v1/publishers/google/models/'));

  // 6. Unified Visual World (--world) injects studio, backdrop, lighting & material direction cleanly
  const out4 = join(dir, 'plate4.png');
  const r4 = await generateMetaphorPlate(
    { prompt: 'Channel manifold cutaway', world: 'scmp-cutaway', out: out4, aspect: '16:9' },
    { GEMINI_API_KEY: 'dummy-key' },
    mockFetch
  );
  assert.equal(r4.visualWorld, 'scmp-cutaway');
  const sentPrompt = calls[3].body.contents[0].parts[0].text;
  assert.ok(sentPrompt.includes('scmp-cutaway') && sentPrompt.includes('#F4F1EA') && sentPrompt.includes('zero embedded text'));

  console.log('test-generate-metaphor-plate: PASS (7/7 checks)');
} finally {
  await rm(dir, { recursive: true, force: true });
}
