# Did any agent reuse another run’s diamond app?

The 20 runs in this collection show **no evidence that an agent reused another submission’s implementation**. This finding covers the recorded activity. The agents worked with different levels of access to the project, so the recordings cannot establish complete isolation.

## Three replacement runs

Earlier attempts by Mistral 5 Nano, MiMo v2.6 Pro and Qwen4 35B read source from other submissions. Nano built on an existing renderer. MiMo and Qwen inspected excerpts containing styling. All three ran again with the earlier submissions moved out of their usual locations. The apps, evaluations and sessions in this collection come from the new runs.

For each replacement, replaying the recorded source changes produced a byte-for-byte match with the submitted HTML.

| Run | Evidence in the replacement session |
|---|---|
| [Mistral 5 Nano](openrouter/mistral-5-nano/index.html) | The [initial write](public-sessions/openrouter/mistral-5-nano.html?targetId=ce30abf5) and 23 successful edits account for the file. A later [Git status check](public-sessions/openrouter/mistral-5-nano.html?targetId=bd2e74ba) exposed folder names. |
| [MiMo v2.6 Pro](openrouter/mimo-v2.6-pro/index.html) | The agent [read the shared prompt](public-sessions/openrouter/mimo-v2.6-pro.html?targetId=b2fe6d4a) and [listed directories](public-sessions/openrouter/mimo-v2.6-pro.html?targetId=f5b9d49a). The [initial write](public-sessions/openrouter/mimo-v2.6-pro.html?targetId=5c004d0a) and 14 successful edits account for the file. |
| [Qwen4 35B](local/qwen4-35b/index.html) | The agent [wrote its own app](public-sessions/local/qwen4-35b.html?targetId=1103ddc9), [inserted 57 generated facet planes](public-sessions/local/qwen4-35b.html?targetId=061a3459) and made seven successful edits. |

## Other contact with earlier runs

Three more sessions show why directory names, browser ports and temporary files matter when reviewing how the agents worked.

| Run | What happened |
|---|---|
| Mistral 5 Flash | After [writing its app](public-sessions/openrouter/mistral-5-flash.html?targetId=276c71a4), the agent [opened an occupied port](public-sessions/openrouter/mistral-5-flash.html?targetId=2de16445). A diagnostic request returned the first 12 lines of Muse Glimmer’s HTML. The agent [switched ports](public-sessions/openrouter/mistral-5-flash.html?targetId=cd5dd931) and tested its own app. The public viewer omits the diagnostic output. |
| GLM 5.4 | One [screenshot](public-sessions/openrouter/glm-5.4.html?targetId=0c3a1f72) was identical to a [Mistral Large 4 screenshot](public-sessions/openrouter/mistral-large-4.html?targetId=db7808d8). Both agents used the same temporary filename. GLM [opened a separate browser session](public-sessions/openrouter/glm-5.4.html?targetId=768094cd) and [captured its own app again](public-sessions/openrouter/glm-5.4.html?targetId=f860c72d). |
| Mistral Large 4 | The agent [listed filenames and sizes](public-sessions/openrouter/mistral-large-4.html?targetId=bf5662c6) and read the shared task prompt. The results showed no other submission’s source. |

## How to inspect the evidence

The review covered the commands and results in the original exports, the submitted HTML and the 413 embedded screenshots. The [sanitized sessions](public-sessions/README.md) keep event IDs but omit some machine diagnostics and directory listings. Only the screenshot pair above matched exactly across runs.

Open a session HTML file locally, append the link’s `?targetId=…` to its file URL and press **O** to expand tool output. On GitHub the links lead to files, so download the session first.
