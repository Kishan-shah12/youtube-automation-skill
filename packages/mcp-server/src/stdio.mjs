#!/usr/bin/env node
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { SERVER_INFO, createCreatorOsMcpServer } from "./server.mjs";

// IMPORTANT: stdout is strictly reserved for JSON-RPC protocol messages.
// All diagnostics and logs MUST go to stderr.
process.stderr.write(`[${SERVER_INFO.name}] starting v${SERVER_INFO.version} on stdio\n`);

process.on("unhandledRejection", (reason) => {
  const msg = reason instanceof Error ? reason.message : String(reason);
  process.stderr.write(`[${SERVER_INFO.name}] unhandledRejection: ${msg}\n`);
});

await serveStdio(() => createCreatorOsMcpServer());
