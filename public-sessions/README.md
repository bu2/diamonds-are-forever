# Sanitized Pi sessions

Download an HTML file and open it locally. Each file contains its own viewer,
the edited session and its screenshots. The JSONL button exports the edited data.

These 20 benchmark runs contain 3,920 events, 1,957 tool calls and
413 screenshots. They retain the recorded reasoning, model names,
token and cost records, and short event keys used in the evaluations.

The public copies omit system instructions, provider signatures and request IDs.
They use substitute paths and tool identifiers. Times are relative to the start
of each run. JSONL dates use 1 January 2000 UTC as the starting point.
Screenshot pixels are unchanged. Metadata was removed from 27 images.

The final columns count tool results where machine diagnostics were withheld
or directory listings were filtered. A tool can also have other edits such as
a substituted path. Commands are historical records and may be unsafe to run.

| Session | Events | Tool calls | Screenshots | Diagnostics omitted | Listings filtered |
|---|---:|---:|---:|---:|---:|
| [local/muse-glimmer-1.5-30b](local/muse-glimmer-1.5-30b.html) | 83 | 39 | 9 | 0 | 4 |
| [local/qwen3.8-27b](local/qwen3.8-27b.html) | 418 | 205 | 39 | 0 | 9 |
| [local/qwen3.8-flash-next](local/qwen3.8-flash-next.html) | 193 | 94 | 13 | 0 | 2 |
| [local/qwen4-35b](local/qwen4-35b.html) | 120 | 57 | 9 | 0 | 1 |
| [openai/astra-6.2](openai/astra-6.2.html) | 89 | 46 | 9 | 6 | 3 |
| [openai/astra-6.3](openai/astra-6.3.html) | 181 | 104 | 45 | 5 | 5 |
| [openai/luna-6](openai/luna-6.html) | 162 | 80 | 18 | 0 | 4 |
| [openai/sol-6.2](openai/sol-6.2.html) | 117 | 63 | 12 | 4 | 3 |
| [openai/terra-6.1](openai/terra-6.1.html) | 119 | 60 | 11 | 0 | 4 |
| [openrouter/claude-fable-5.2](openrouter/claude-fable-5.2.html) | 479 | 245 | 54 | 21 | 0 |
| [openrouter/claude-opus-5.5](openrouter/claude-opus-5.5.html) | 284 | 138 | 27 | 12 | 6 |
| [openrouter/deepseek-v4.1-flash-1017](openrouter/deepseek-v4.1-flash-1017.html) | 294 | 144 | 37 | 2 | 15 |
| [openrouter/gemini-4-neon](openrouter/gemini-4-neon.html) | 84 | 42 | 12 | 1 | 2 |
| [openrouter/glm-5.4](openrouter/glm-5.4.html) | 279 | 136 | 31 | 0 | 7 |
| [openrouter/kimi-k3.1-pro](openrouter/kimi-k3.1-pro.html) | 85 | 38 | 6 | 1 | 4 |
| [openrouter/mimo-v2.6-pro](openrouter/mimo-v2.6-pro.html) | 215 | 109 | 7 | 1 | 7 |
| [openrouter/mistral-5-flash](openrouter/mistral-5-flash.html) | 195 | 103 | 22 | 3 | 3 |
| [openrouter/mistral-5-nano](openrouter/mistral-5-nano.html) | 278 | 139 | 28 | 2 | 5 |
| [openrouter/mistral-large-4](openrouter/mistral-large-4.html) | 98 | 45 | 8 | 0 | 6 |
| [openrouter/qwen4-max](openrouter/qwen4-max.html) | 147 | 70 | 16 | 0 | 6 |
