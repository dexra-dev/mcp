import assert from 'node:assert/strict'
import { readFile, readdir, realpath } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join, relative, resolve } from 'node:path'
import test from 'node:test'

const root = fileURLToPath(new URL('../', import.meta.url))
const json = async (path) => JSON.parse(await readFile(join(root, path), 'utf8'))

test('client manifests reuse the skill and agree on the remote service and package identity', async () => {
  const portable = await json('plugin.json')
  const mcp = await json('mcp.json')
  const gemini = await json('gemini-extension.json')
  const claude = await json('.claude-plugin/plugin.json')
  const marketplace = await json('.claude-plugin/marketplace.json')
  for (const client of [gemini, claude, marketplace.plugins[0]]) {
    assert.equal(client.name, portable.name)
    assert.equal(client.version, portable.version)
  }
  assert.equal(mcp.mcpServers.dexra.type, 'streamable-http')
  assert.equal(gemini.mcpServers.dexra.httpUrl, mcp.mcpServers.dexra.url)
  assert.equal(claude.mcpServers.dexra.url, mcp.mcpServers.dexra.url)
  assert.equal(claude.mcpServers.dexra.type, 'http')
  assert.equal(new URL(mcp.mcpServers.dexra.url).origin, 'https://api.dexra.dev')
  assert.equal(marketplace.plugins[0].source, './')
  assert.deepEqual(await readdir(join(root, 'skills')), ['dexra-solana-risk'])
  for (const client of [portable, gemini, claude]) assert.equal(client.skills, undefined)
  const skillPath = join(root, 'skills/dexra-solana-risk/SKILL.md')
  assert.equal(await realpath(skillPath), skillPath)
  const skill = await readFile(skillPath, 'utf8')
  assert.match(skill, /^---\nname: dexra-solana-risk\n/)
  const reference = resolve(skillPath, '..', 'references/connect.md')
  assert.ok(!relative(root, reference).startsWith('..'))
  assert.match(await readFile(reference, 'utf8'), /Streamable HTTP/)
})

test('account credentials use native secret declarations; portable headers stay credential-free', async () => {
  const portable = await json('mcp.json')
  assert.equal(portable.mcpServers.dexra.headers, undefined)
  const gemini = await json('gemini-extension.json')
  const settings = gemini.settings.filter((setting) => setting.envVar === 'DEXRA_API_KEY')
  assert.equal(settings.length, 1)
  assert.equal(settings[0].sensitive, true)
  assert.equal(gemini.mcpServers.dexra.headers.Authorization, 'Bearer ${DEXRA_API_KEY}')
  const claude = await json('.claude-plugin/plugin.json')
  assert.equal(claude.userConfig.api_key.sensitive, true)
  assert.equal(claude.userConfig.api_key.required, true)
  assert.equal(claude.userConfig.api_key.default, undefined)
  assert.equal(claude.mcpServers.dexra.headers.Authorization, 'Bearer ${user_config.api_key}')
  for (const config of [portable, gemini, claude]) {
    const serialized = JSON.stringify(config)
    assert.doesNotMatch(serialized, /dxr_[A-Za-z0-9]+|autoApprove|headersHelper|"trust"\s*:\s*true/)
    for (const server of Object.values(config.mcpServers)) {
      assert.equal(server.command, undefined)
      assert.equal(server.args, undefined)
      assert.equal(server.env, undefined)
      assert.equal(server.trust, undefined)
    }
    assert.equal(config.hooks, undefined)
  }
})

test('Claude directory assets remain inside the shared package', async () => {
  const claude = await json('.claude-plugin/plugin.json')
  const icon = resolve(root, claude.icon)
  assert.ok(!relative(root, icon).startsWith('..'))
  const png = await readFile(icon)
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10])
  assert.match(await readFile(join(root, 'LICENSE'), 'utf8'), /MIT License/)
  for (const field of ['documentationUrl', 'supportUrl', 'privacyPolicyUrl', 'termsOfServiceUrl']) {
    assert.equal(new URL(claude[field]).protocol, 'https:')
  }
})
