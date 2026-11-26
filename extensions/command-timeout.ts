/**
 * Pi Command Timeout Extension
 *
 * Gives the built-in `bash` / `powershell` tools a default timeout (seconds)
 * when the model omits one, so a hung command (interactive prompt, dead
 * network, blocking read on a fifo, ...) can never stall a session forever.
 *
 * Tuning:
 *   PI_COMMAND_TIMEOUT_SEC=<seconds>   default 120
 *   PI_COMMAND_TIMEOUT=off             keep pi's built-in "no default timeout"
 */

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

/** Tools that accept a `timeout` argument measured in seconds. */
const COMMAND_TOOLS = new Set(["bash", "powershell"]);

const DEFAULT_SECONDS = 120;

function resolveDefaultSeconds(): number | undefined {
	const raw = (process.env.PI_COMMAND_TIMEOUT ?? "").trim().toLowerCase();
	if (raw === "off" || raw === "0" || raw === "false" || raw === "disabled") return undefined;
	const parsed = Number(raw);
	return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_SECONDS;
}

export default function (pi: ExtensionAPI) {
	const defaultSeconds = resolveDefaultSeconds();
	if (defaultSeconds === undefined) return;

	pi.on("tool_call", (event) => {
		if (!COMMAND_TOOLS.has(event.toolName)) return undefined;

		const input = event.input as { timeout?: unknown };
		if (typeof input.timeout !== "number" || !(input.timeout > 0)) {
			input.timeout = defaultSeconds;
		}
		return undefined;
	});
}
