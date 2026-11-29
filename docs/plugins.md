# Install the Dexra skill and MCP connection

These Git packages reuse [one canonical skill](../skills/dexra-solana-risk/SKILL.md) and the hosted Streamable HTTP endpoint `https://api.dexra.dev/mcp`. They require a compatible client and internet access; no npm package, local server, wallet, Python dependency or Node runtime is needed by the HTTP integration itself. Git-based installation needs Git where the client requires it.

| Client | Package entry point | Skill discovery |
| --- | --- | --- |
| Cursor, Kiro, Hermes with Agent Plugins v1 support | [`plugin.json`](../plugin.json), [`mcp.json`](../mcp.json) | `skills/dexra-solana-risk/SKILL.md` |
| Gemini CLI | [`gemini-extension.json`](../gemini-extension.json) | Same `skills/` directory |
| Claude Code | [`.claude-plugin/plugin.json`](../.claude-plugin/plugin.json), [marketplace](../.claude-plugin/marketplace.json) | Same `skills/` directory |

The plugin version `1.0.0` identifies this Git package. It doesn't change npm `@dexra-dev/mcp@0.2.1`, the hosted server version, or the Official MCP Registry descriptor. Public source availability doesn't mean a marketplace has approved or indexed the package.

## Account, cost and privacy

Create a registered account and API key at [dexra.dev/app/keys](https://dexra.dev/app/keys). Analytical tools require that key, including zero-credit `describe_address`. Only `service_stats` and `score_performance` are public reports; neither analyzes your address. An unauthenticated connection can initialize and list tool schemas. Dexra doesn't offer OAuth for this connection; don't select OAuth or treat anonymous x402 payment as account access.

Installing or enabling a plugin doesn't authorize analysis, credit purchases, payments or transaction execution. Confirm the selected tool's live metadata and cost within the user's budget before calling it. Don't run analytics to test setup. On missing credentials, authentication failure or exhausted credits, stop and resolve account access rather than retrying a metered call automatically.

Calls send the account credential and the selected tool's inputs to Dexra over HTTPS. The remote service handles those requests under its [privacy policy](https://dexra.dev/privacy) and [terms](https://dexra.dev/terms). These manifests add no telemetry, hooks, local commands, background processes or automatic approvals. The optional npm bridge and Skills CLI are separate installation routes with their own behavior. Never paste a key into chat, URLs, public files or command arguments. Keep client-resolved settings private.

## Gemini CLI

Install from GitHub, optionally adding `--ref <reviewed-commit>` to pin the source:

```sh
gemini extensions install https://github.com/dexra-dev/mcp
```

Use the install prompt for **Dexra API key**. The manifest declares `DEXRA_API_KEY` as a sensitive extension setting, so Gemini stores it through its native secure credential handling and substitutes it into the HTTP Authorization header. Don't use `--skip-settings` for account setup. To change the key later:

```sh
gemini extensions config dexra
gemini extensions list
```

Restart Gemini. Inspect `/extensions list`, `/skills list` and `/mcp`; confirm `dexra-solana-risk` and the Dexra MCP connection appear before requesting analysis. Remove with `gemini extensions uninstall dexra`. Manage any retained credential through Gemini's extension settings; uninstalling a client plugin doesn't revoke the Dexra account key.

## Claude Code

Use a current Claude Code version with sensitive plugin `userConfig` support. The package was validated on 2.1.332. Add the bundled marketplace, then choose the project scope explicitly:

```sh
claude plugin marketplace add dexra-dev/mcp
claude plugin install dexra@dexra-plugins --scope project
```

When enabling the plugin, enter the key in Claude's **Dexra API key** configuration prompt, or open `/plugin` and configure `dexra@dexra-plugins`. The `sensitive` option uses Claude's secure credential store; `${user_config.api_key}` supplies the header. Don't replace it with a resolved key in the manifest. Restart the session, inspect `/mcp`, and invoke `/dexra:dexra-solana-risk` for the workflow. `claude plugin details dexra@dexra-plugins` lists its components without running analysis.

For local review without installation, `claude --plugin-dir /absolute/path/to/checkout` loads the package for that session. Validate files with `claude plugin validate /absolute/path/to/checkout --strict --profile directory`; this local check doesn't replace the directory portal's validation and security review.

Remove using the same scope:

```sh
claude plugin uninstall dexra@dexra-plugins --scope project
claude plugin marketplace remove dexra-plugins
```

Remove the marketplace only if you no longer need it. Claude's public directory reviews the plugin bundle separately from a referenced remote MCP server; a bundle doesn't imply the remote service has directory approval.

## Cursor and Kiro

Both clients accept root Agent Plugins v1 manifests. For a local Cursor install, copy the reviewed package files into a new `~/.cursor/plugins/local/dexra` directory (omit `.git`), reload Cursor, and inspect **Customize**. Local plugin imports must be allowed by your administrator on Enterprise. Don't install a second copy with the same name from a marketplace. Marketplace installation becomes available only after acceptance. In Kiro, open **Powers → Add Custom Power → Import power from a repository URL**, enter `https://github.com/dexra-dev/mcp`, then install. A local folder containing `plugin.json` also works. Kiro manages and namespaces a power's MCP connection internally.

Agent Plugins v1 defines fixed public headers, with no portable API-key prompt or environment interpolation. Accordingly, root `mcp.json` contains no Authorization header. Installing it enables metadata discovery and public reports; analytical access needs client-native configuration. If your client offers credentials for the installed server, set `Authorization: Bearer …` or `X-Api-Key` there. Otherwise disable the package's unauthenticated MCP connection in the client's MCP controls and add an authenticated native connection while keeping the skill enabled. Avoid leaving two active Dexra connections.

For Cursor's native **user-level** MCP config, merge this server entry into `~/.cursor/mcp.json`, preserving other servers. Provide `DEXRA_API_KEY` securely in Cursor's launch environment:

```json
{
  "mcpServers": {
    "dexra-account": {
      "url": "https://api.dexra.dev/mcp",
      "headers": { "Authorization": "Bearer ${env:DEXRA_API_KEY}" }
    }
  }
}
```

Kiro's native user-level `~/.kiro/settings/mcp.json` uses the same entry with header value `Bearer ${DEXRA_API_KEY}`. These are client-native examples, not valid credential references in the portable manifest. Reload the client, inspect its skills/powers and MCP views, and verify schemas only. If the client can't disable or configure an installed server separately, install only the canonical skill through its supported skill path and use the native connection.

Uninstall the plugin in Cursor's plugin management UI or the power in Kiro's Installed Powers panel. For a local Cursor copy, remove only the `~/.cursor/plugins/local/dexra` directory you created and reload. Remove only the `dexra-account` entry you added separately, and remove the launch environment secret if no longer needed. Preserve other MCP connections.

## Hermes

Use a Hermes release whose Agent Plugins adapter supports Streamable HTTP. The reviewed 0.23.5 source supports root `plugin.json` without a `plugin.yaml` or Python entrypoint; no compatibility wrapper runs here. Review the installed commit before enabling; use an immutable SHA when submitting to its catalog:

```sh
hermes plugins install https://github.com/dexra-dev/mcp --no-enable
hermes plugins list
hermes plugins enable dexra
```

Inspect the installed plugin name in `plugins list` before enabling. The skill appears as `dexra:dexra-solana-risk` through `skills_list` and `skill_view`; server names can conflict with an existing native configuration. Configure account credentials through Hermes' native MCP settings and its profile-aware secret handling, following [the MCP guide](https://hermes-agent.nousresearch.com/docs/user-guide/features/mcp). Store `DEXRA_API_KEY` through the active profile's secret configuration, then merge this native entry into that profile's `config.yaml`:

```yaml
mcp_servers:
  dexra:
    url: https://api.dexra.dev/mcp
    headers:
      Authorization: "Bearer ${DEXRA_API_KEY}"
```

A native `mcp_servers.dexra` entry overrides the package's unauthenticated entry. Don't add this credential placeholder to portable `mcp.json`, where the standard leaves it literal. Reload MCP connections after configuration. If your release has no supported route for an account header, keep analysis disabled and use a supported client instead.

Remove with `hermes plugins remove dexra`; remove only separately added native MCP configuration and the unneeded secret through Hermes. Catalog admission additionally requires a reviewer-approved immutable SHA and `hermes plugins validate /path/to/checkout --install-deps`. The package's source and static checks don't substitute for that client validation or human review.

## Check setup and recover

First inspect the client's tool inventory and perform only `initialize` and `tools/list`. Expect `pool_health`, `clmm_range_stats`, `lp_position_check` and `swap_preflight`, with their current schemas and read-only annotations. A schema listing proves connectivity; it doesn't prove account authorization, an available credit balance, or a completed analysis. Never call paid tools as a connection test.

After setup, try a task with inputs you choose to disclose: a supported pool account; an actual Orca Whirlpools Position account; or a mint, buy/sell side and positive amount for a proposed swap. Ask for missing inputs and budget authorization before analysis. Keep partial coverage, `unknown` and observation time visible. Dexra doesn't sign or send transactions or guarantee safety or returns.

To roll back, disable or uninstall the package and remove only its separately added connection. For Git installs, reinstall a previously reviewed commit through the client's supported pinning flow. Revoke the API key at Dexra if it was exposed; uninstalling doesn't revoke it.

## Maintainer checks and submission

Run `npm test` and `claude plugin validate . --strict --profile directory`. Validate `plugin.json` and `mcp.json` against the [official Agent Plugins v1 schemas](https://agent-plugins.org/schemas). Check a Git archive includes the manifests, skill, reference, license and icon; npm's existing `files` allowlist intentionally doesn't distribute these Git packages.

Verification for this package: nine Node tests, official Agent Plugins schema validation, Claude Code 2.1.332 strict plugin/marketplace validation, and an isolated Claude project install/discovery/removal passed. That client discovered one skill and one MCP server and reported the required account key as unset. Gemini 0.71.1 and Hermes 0.23.5 compatibility was reviewed against their source; their CLIs and the Cursor/Kiro clients weren't installed on the validation machine. Their full install/secret-resolution checks and each marketplace's remote validation remain pending. No account credential, model inference or analytical tool call was used for validation.

For Gemini Gallery discovery, the public default branch needs root `gemini-extension.json` and the GitHub topic `gemini-cli-extension`; its crawler validates and indexes separately. Cursor and Kiro review their submissions, and Hermes reviews a pinned source SHA. Claude's developer portal must validate the selected plugin folder before submission. Don't describe any of these reviews as complete based on a local install.

Primary format references: [Agent Plugins](https://agent-plugins.org/specification), [Gemini reference](https://geminicli.com/docs/extensions/reference/) and [releasing](https://geminicli.com/docs/extensions/releasing/), [Cursor](https://cursor.com/docs/reference/plugins), [Kiro creation](https://kiro.dev/docs/powers/create/) and [installation](https://kiro.dev/docs/powers/installation/), [Claude manifest](https://code.claude.com/docs/en/plugins/manifest-reference) and [directory checklist](https://claude.com/docs/plugins/pre-submission-checklist), [Hermes plugins](https://hermes-agent.nousresearch.com/docs/developer-guide/plugins) and [catalog rules](https://hermes-agent.nousresearch.com/docs/developer-guide/plugins/catalog-submission). Recheck compatibility when a client or specification changes.
