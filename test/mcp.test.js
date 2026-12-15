import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';
import { recommendDevices, compareDevices, getCapability, getMetadata, listDevices, listQuestions } from 'caniglass';

test('stdio tools return the same evidence as the SDK and reject invalid requests', { timeout: 15000 }, async t => {
  const client = new Client({ name: 'caniglass-test', version: '1.0.0' });
  const transport = new StdioClientTransport({
    command: process.execPath, args: [fileURLToPath(new URL('../sdk/mcp.js', import.meta.url))],
  });
  t.after(() => client.close());
  await client.connect(transport);
  const { prompts } = await client.listPrompts();
  assert.ok(prompts.some(prompt => prompt.name === 'plan_glasses_app'));
  const plan = await client.getPrompt({ name: 'plan_glasses_app', arguments: { project: 'Live captions' } });
  assert.match(plan.messages[0].content.text, /Live captions/);
  assert.match(plan.messages[0].content.text, /recommend_devices/);
  await assert.rejects(client.getPrompt({ name: 'plan_glasses_app', arguments: { project: ' ' } }));
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(tool => tool.name).sort(), ['compare_devices', 'get_capability', 'list_catalog', 'recommend_devices']);
  for (const tool of tools) {
    assert.equal(tool.annotations.readOnlyHint, true);
    assert.equal(tool.annotations.openWorldHint, false);
  }
  const call = (name, args) => client.callTool({ name, arguments: args });
  const requirements = ['display_draw', 'camera_frames'];
  const deviceId = 'brilliant-labs-halo';
  const questionId = 'camera_frames';
  for (const [tool, args, expected] of [
    ['recommend_devices', { requirements, limit: 2 }, recommendDevices(requirements, 2)],
    ['list_catalog', {}, { devices: listDevices(), questions: listQuestions() }],
    ['get_capability', { deviceId, questionId }, { capability: getCapability(deviceId, questionId) }],
    ['compare_devices', { requirements }, { requirements, devices: compareDevices(requirements) }],
  ]) {
    const response = await call(tool, args);
    assert.ok(!response.isError);
    assert.deepEqual(response.structuredContent, { metadata: getMetadata(), ...expected });
    assert.deepEqual(JSON.parse(response.content[0].text), response.structuredContent);
  }
  for (const [tool, args] of [
    ['recommend_devices', { requirements, limit: 0 }],
    ['recommend_devices', { requirements, limit: 11 }],
    ['recommend_devices', { requirements: ['input', 'input'] }],
    ['recommend_devices', { requirements: ['display_pixels'] }],
    ['compare_devices', { requirements: [] }],
    ['compare_devices', { requirements: ['input', 'input'] }],
    ['compare_devices', { requirements: ['display_pixels'] }],
    ['get_capability', { deviceId: '__proto__', questionId }],
    ['get_capability', { deviceId, questionId, url: 'https://example.org' }],
  ]) {
    const response = await call(tool, args);
    assert.equal(response.isError, true, JSON.stringify(args));
  }
  assert.ok((await call('list_catalog', {})).structuredContent);
});
