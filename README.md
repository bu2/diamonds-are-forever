# Diamonds

Twenty AI coding models took on the [same WebGL2 prompt](diamond-prompt.txt). Each had to build a single HTML file showing a rotating, brilliant-cut diamond above a floor, lit by a white spotlight and three colored lasers.

**Watch the floor as the diamond turns.** The brief asks for light patterns calculated from rays leaving the facets. A convincing gemstone can still cast a fixed pattern or put the light in the wrong place.

https://github.com/user-attachments/assets/14a53ff3-b738-4ef3-a66f-b5e954c16048

[Download *Diamonds are forever* in full resolution (MP4, 1:17, 45.5 MiB)](diamonds-are-forever-v2.mp4?raw=true)

## Try a submission

Choose **Demo** in the **App** column to run a submission in a browser with WebGL2 enabled. Choose **Source** to inspect the code on GitHub. Each demo is a single HTML file you can also open locally.

1. Pause the rotation and orbit the camera. Check whether the light spots stay in the same places on the floor.
2. Resume rotation and watch how the pattern changes as each facet turns into the light.
3. Set ambient light to zero and turn off the spotlight and lasers. The scene should go black. Turn one light back on and see what it illuminates.

## Results

The table follows the overall scores in the individual evaluations, from lowest to highest. Where a review gives separate scores for the app and the agent’s work, the table uses the app score. The reviews vary in how they weigh optical accuracy, presentation, speed and testing. Each row represents one selected run of this task.

| Model | App | Score / 10 | Provider | Evaluation | Pi session |
|---|---|---:|---|---|---|
| Qwen3.8 27B | [Demo](https://bu2.github.io/diamonds-are-forever/local/qwen3.8-27b/index.html)&nbsp;·&nbsp;[Source](local/qwen3.8-27b/index.html) | 3 | Local | [Review](local/qwen3.8-27b/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/local/qwen3.8-27b.html) |
| Muse Glimmer 1.5 30B | [Demo](https://bu2.github.io/diamonds-are-forever/local/muse-glimmer-1.5-30b/index.html)&nbsp;·&nbsp;[Source](local/muse-glimmer-1.5-30b/index.html) | 5 | Local | [Review](local/muse-glimmer-1.5-30b/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/local/muse-glimmer-1.5-30b.html) |
| Qwen3.8 Flash Next | [Demo](https://bu2.github.io/diamonds-are-forever/local/qwen3.8-flash-next/diamond.html)&nbsp;·&nbsp;[Source](local/qwen3.8-flash-next/diamond.html) | 5 | Local | [Review](local/qwen3.8-flash-next/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/local/qwen3.8-flash-next.html) |
| Qwen4 35B | [Demo](https://bu2.github.io/diamonds-are-forever/local/qwen4-35b/index.html)&nbsp;·&nbsp;[Source](local/qwen4-35b/index.html) | 5.5 | Local | [Review](local/qwen4-35b/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/local/qwen4-35b.html) |
| Kimi K3.1 Pro | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/kimi-k3.1-pro/index.html)&nbsp;·&nbsp;[Source](openrouter/kimi-k3.1-pro/index.html) | 6 | OpenRouter | [Review](openrouter/kimi-k3.1-pro/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/kimi-k3.1-pro.html) |
| Luna 6 | [Demo](https://bu2.github.io/diamonds-are-forever/openai/luna-6/index.html)&nbsp;·&nbsp;[Source](openai/luna-6/index.html) | 6.5 | OpenAI | [Review](openai/luna-6/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openai/luna-6.html) |
| Mistral 5 Nano | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/mistral-5-nano/index.html)&nbsp;·&nbsp;[Source](openrouter/mistral-5-nano/index.html) | 6.5 | OpenRouter | [Review](openrouter/mistral-5-nano/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/mistral-5-nano.html) |
| Mistral Large 4 | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/mistral-large-4/index.html)&nbsp;·&nbsp;[Source](openrouter/mistral-large-4/index.html) | 6.5 | OpenRouter | [Review](openrouter/mistral-large-4/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/mistral-large-4.html) |
| Qwen4 Max | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/qwen4-max/index.html)&nbsp;·&nbsp;[Source](openrouter/qwen4-max/index.html) | 6.5 | OpenRouter | [Review](openrouter/qwen4-max/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/qwen4-max.html) |
| DeepSeek V4.1 Flash 1017 | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/deepseek-v4.1-flash-1017/index.html)&nbsp;·&nbsp;[Source](openrouter/deepseek-v4.1-flash-1017/index.html) | 7 | OpenRouter | [Review](openrouter/deepseek-v4.1-flash-1017/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/deepseek-v4.1-flash-1017.html) |
| GLM 5.4 | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/glm-5.4/diamond.html)&nbsp;·&nbsp;[Source](openrouter/glm-5.4/diamond.html) | 7 | OpenRouter | [Review](openrouter/glm-5.4/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/glm-5.4.html) |
| MiMo v2.6 Pro | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/mimo-v2.6-pro/index.html)&nbsp;·&nbsp;[Source](openrouter/mimo-v2.6-pro/index.html) | 7.5 | OpenRouter | [Review](openrouter/mimo-v2.6-pro/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/mimo-v2.6-pro.html) |
| Mistral 5 Flash | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/mistral-5-flash/index.html)&nbsp;·&nbsp;[Source](openrouter/mistral-5-flash/index.html) | 7.5 | OpenRouter | [Review](openrouter/mistral-5-flash/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/mistral-5-flash.html) |
| Claude Opus 5.5 | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/claude-opus-5.5/index.html)&nbsp;·&nbsp;[Source](openrouter/claude-opus-5.5/index.html) | 8 | OpenRouter | [Review](openrouter/claude-opus-5.5/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/claude-opus-5.5.html) |
| Gemini 4 Neon | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/gemini-4-neon/index.html)&nbsp;·&nbsp;[Source](openrouter/gemini-4-neon/index.html) | 8 | OpenRouter | [Review](openrouter/gemini-4-neon/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/gemini-4-neon.html) |
| Terra 6.1 | [Demo](https://bu2.github.io/diamonds-are-forever/openai/terra-6.1/index.html)&nbsp;·&nbsp;[Source](openai/terra-6.1/index.html) | 8 | OpenAI | [Review](openai/terra-6.1/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openai/terra-6.1.html) |
| Claude Fable 5.2 | [Demo](https://bu2.github.io/diamonds-are-forever/openrouter/claude-fable-5.2/index.html)&nbsp;·&nbsp;[Source](openrouter/claude-fable-5.2/index.html) | 8.5 | OpenRouter | [Review](openrouter/claude-fable-5.2/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openrouter/claude-fable-5.2.html) |
| Sol 6.2 | [Demo](https://bu2.github.io/diamonds-are-forever/openai/sol-6.2/index.html)&nbsp;·&nbsp;[Source](openai/sol-6.2/index.html) | 8.5 | OpenAI | [Review](openai/sol-6.2/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openai/sol-6.2.html) |
| Astra 6.2 | [Demo](https://bu2.github.io/diamonds-are-forever/openai/astra-6.2/index.html)&nbsp;·&nbsp;[Source](openai/astra-6.2/index.html) | 9 | OpenAI | [Review](openai/astra-6.2/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openai/astra-6.2.html) |
| Astra 6.3 | [Demo](https://bu2.github.io/diamonds-are-forever/openai/astra-6.3/index.html)&nbsp;·&nbsp;[Source](openai/astra-6.3/index.html) | 9 | OpenAI | [Review](openai/astra-6.3/eval.md) | [Session](https://bu2.github.io/diamonds-are-forever/public-sessions/openai/astra-6.3.html) |

The [reuse review](session-reuse-review.md) explains why three models were rerun, which attempts appear here and what the session records can establish. The video shows all 20 submissions in the same order as the table. Camera angles, lighting and settings vary between runs.

## Explore the sessions

Choose **Session** in the results table to open the sanitized Pi reader for that run. You can search the conversation, inspect tool calls and view screenshots. The [session index](public-sessions/README.md) lists the files for offline use and describes the privacy edits. Treat the recorded commands as historical evidence. Some commands can change or delete files.

The submitted apps are preserved byte for byte. The evaluations originally referred to private uploads. Links now lead to the corresponding app and sanitized session. Specific hardware names have been generalized.

## Run another experiment

The apps and viewers need no setup. For a new OpenRouter run, install Node.js 20 or newer, npm, Zsh and the Pi coding agent with OpenRouter configured. From the repository root, run `npm ci`, then `./run.zsh owner/model` with your chosen model ID. This uses your provider account and may incur charges.

The launcher supplies the prompt, [project instructions](AGENTS.md), [simulation checks](skills/simulation-checks/SKILL.md) and the Playwright guidance from the pinned CLI package. It creates a temporary folder outside the collection. This reduces accidental contact with earlier solutions. The agent still has the permissions of the process that runs it.

Two submissions include extra checks. GLM’s geometry test uses Node.js alone. MiMo’s browser test also needs the npm dependencies and Chromium installed through Playwright.

```sh
node openrouter/glm-5.4/test-geom.mjs
npx playwright install chromium
node openrouter/mimo-v2.6-pro/final-check.mjs
```

MiMo’s test uses relative paths and writes screenshots under its own ignored `test-results/` directory. Its frame-rate check depends on the GPU and display.

## Maintaining the public copies

Keep original Pi exports private. The [sanitizer](sanitize-sessions.py) expects Python 3.9+ and one matching `pi-session-*.html` in each provider/model directory. The private originals are excluded from Git, so a public checkout can view the sessions but cannot regenerate them on its own.

With the complete private inputs present, `python3 sanitize-sessions.py --check` compares the generated copies with the published files. Omit `--check` to rebuild. Review new screenshots and free text before sharing them. The sanitizer preserves image pixels.
