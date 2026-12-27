#!/bin/zsh
set -eu

usage() {
  print -u2 'Usage: ./run.zsh [--separate-skills] [--thinking LEVEL] owner/model'
  exit 2
}

thinking=max
messages=()
while (( $# )); do
  case $1 in
    --separate-skills)
      # An empty first message reproduces the separate skills turn in the GPT sessions.
      messages=('')
      shift
      ;;
    --thinking)
      case ${2:-} in
        off|minimal|low|medium|high|xhigh|max) thinking=$2 ;;
        *) usage ;;
      esac
      shift 2
      ;;
    -*) usage ;;
    *) break ;;
  esac
done

if (( $# != 1 )) || [[ $1 != ?*/?* ]]; then
  usage
fi

root=${0:A:h}
model=$1
export PATH="$root/node_modules/.bin:$PATH"
playwright_skill="$root/node_modules/@playwright/cli/skills/playwright-cli/SKILL.md"
if [[ ! -r $playwright_skill ]]; then
  print -u2 'Run npm ci in the repository first.'
  exit 1
fi
if ! command -v pi >/dev/null; then
  print -u2 'Install the Pi coding agent and configure OpenRouter first.'
  exit 1
fi
brief=$(<"$root/diamond-prompt.txt")
messages+=("$brief")
# Work outside the published collection so other submissions are not siblings.
run_dir=$(mktemp -d "${TMPDIR:-/tmp}/diamonds-${model//\//--}.XXXXXXXX")
cp "$root/AGENTS.md" "$run_dir/"
cd "$run_dir"
print -r -- "Run folder: $run_dir"
print 'Use /export pi-session-original.html in Pi. Save your app and private export before the temporary folder expires.'

exec pi --provider openrouter --model "$model" --thinking "$thinking" \
  "@$playwright_skill" \
  "@$root/skills/simulation-checks/SKILL.md" \
  "${messages[@]}"
