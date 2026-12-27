#!/usr/bin/env python3
"""Build standalone, sanitized copies of this benchmark's Pi v3 sessions.

Run from any directory with Python 3.9+. Use --check to verify without writing.
Only the reviewed viewer shells are copied. Review screenshots and free text
before publishing any new session. This program does not redact image pixels.
"""

import argparse
import base64
from collections import Counter
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import struct
import tempfile


ROOT = Path(__file__).resolve().parent
DEST = ROOT / "public-sessions"
PROVIDERS = ("local", "openai", "openrouter")
DATA_TAG = b'<script id="session-data" type="application/json">'
VIEWERS = {
    # SHA-256 of the entire HTML document with the Base64 payload removed.
    "02f3de8bc24b6a0d23fcdec4fc8d17569c06f9a87583ec2fd65ca8a6643ef149",
    "58acf2bc1ab008d8250950008fbcd9d507e9732993855fedc1adb8acb775b782",
}
EPOCH = 946684800000  # 2000-01-01 UTC. Preserve intervals in the Pi schema.
OMITTED = "[Machine diagnostics omitted for publication]"
SYSTEM = "[Private system instructions omitted for publication]"
INVENTORY = re.compile(
    r"(?m)^[ \t]*[dls-][rwxstST-]{9}[@+]?\s+\d+\s+.*|^[ \t]*total \d+[ \t]*$"
    r"|^.*(?:pi-session-\d{4}-|\.DS_Store\b).*"
)
DIAGNOSTIC = re.compile(
    r"\b(?:uname|system_profiler|sysctl|sw_vers|lsof|pgrep|printenv|whoami)\b"
    r"|\bps\s+(?:-|aux)|\benv\s*\||\blog show\b|\bls\b[^;\n|&]{0,80}"
    r"(?:/Applications|/Library/|~/|(?:^|\s)\.\.(?:\s|/|$))"
)
MACHINE_TEXT = re.compile(
    r"(?im)^(?:PI_[A-Z_]+=|.*\sIPv[46]\s.+\(LISTEN\)|.*Darwin Kernel Version"
    # A home-directory search can reveal installed apps through access errors.
    r"|find: .*: (?:Operation not permitted|Permission denied)"
    r"|.*--(?:field-trial-handle|trace-process-track-uuid|user-data-dir)="
    r"|\s*Graphics/Displays:|\s*PID +(?:PPID|COMMAND|ELAPSED)"
    r"|\S+\s+\d+\s+\d+\.\d+\s+\d+\.\d+\s+\d+\s+\d+)"
)
UUID = re.compile(r"(?i)[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}")
HOST = re.compile(r"\bDarwin (\S+) [\d.]+ Darwin Kernel Version")
# Pi CLI test artifacts use wall-clock timestamps as filenames.
DATE = re.compile(r"\b20\d\d-\d\d-\d\d(?:T\d\d[:\-]\d\d[:\-]\d\d(?:[.\-]\d+)?Z?)?")
CLOCK = re.compile(r"\b\d{1,2}:\d\d:\d\d(?:\.\d+)?\b")
HARDWARE = re.compile(r"(?i)\b(?:Apple +M[1-9](?: +(?:Max|Pro|Ultra))?|M[1-9] +(?:Max|Pro|Ultra))\b")
FORBIDDEN = re.compile(
    r"(?i)/users/[^/\s]+/|/home/[^/\s]+/|/var/folders/|/library/caches/|\.pi/agent/"
    r"|--users-|\.pi/skills/|\.local\b(?=\s|:)|\bPI_SESSION_(?:FILE|ID)\b"
    r"|@(?:users\.noreply\.)?github\.com|chatgpt\.com/library|sandbox:/workspace/"
    r"|(?:^|\W)(?:sk-(?:proj-|ant-|or-v1-)?[a-z0-9_-]{20,}|gh[pousr]_[a-z0-9]{30,}"
    r"|github_pat_[\w-]{25,}|AKIA[A-Z0-9]{16}|Bearer\s+[\w.-]{24,})"
    r"|-----BEGIN [\w ]*PRIVATE KEY-----"
)


def unpack(blob):
    prefix, tag, tail = blob.partition(DATA_TAG)
    encoded, closing, suffix = tail.partition(b"</script>")
    if not tag or not closing or DATA_TAG in tail:
        raise ValueError("Expected one embedded Pi session")
    return json.loads(base64.b64decode(encoded, validate=True)), prefix + tag + closing + suffix


def strip_metadata(image):
    """Keep the original compressed pixels. Discard ancillary metadata."""
    raw = base64.b64decode(image["data"], validate=True)
    if image["mimeType"] == "image/png" and raw.startswith(b"\x89PNG\r\n\x1a\n"):
        result = bytearray(raw[:8])
        pos = 8
        while pos < len(raw):
            size, tag = struct.unpack_from(">I4s", raw, pos)
            end = pos + 12 + size
            if end > len(raw):
                raise ValueError("Truncated PNG")
            if tag in (b"IHDR", b"PLTE", b"IDAT", b"IEND", b"tRNS", b"gAMA", b"cHRM", b"sRGB"):
                result.extend(raw[pos:end])
            pos = end
            if tag == b"IEND":
                return bytes(result)
    if image["mimeType"] == "image/jpeg" and raw.startswith(b"\xff\xd8"):
        # The four JPEGs are standard JFIF files without comments or EXIF.
        pos = 2
        while pos < len(raw) and raw[pos] == 255:
            tag, length = struct.unpack_from(">BH", raw, pos + 1)
            if tag == 0xDA:
                if raw.endswith(b"\xff\xd9"):
                    return raw
                break
            if 0xE0 <= tag <= 0xEF or tag == 0xFE:
                if tag != 0xE0 or length != 16 or raw[pos+4:pos+9] != b"JFIF\x00":
                    raise ValueError("Unreviewed JPEG metadata")
            pos += 2 + length
    raise ValueError("Unrecognized image format")


def strings(obj):
    if isinstance(obj, dict):
        for key, value in obj.items():
            if key != "data" or obj.get("type") != "image":
                yield from strings(value)
    elif isinstance(obj, list):
        for value in obj:
            yield from strings(value)
    elif isinstance(obj, str):
        yield obj


def ms(iso):
    return round(datetime.fromisoformat(iso.replace("Z", "+00:00")).timestamp() * 1000)


def iso(millis):
    dt = datetime.fromtimestamp(millis / 1000, tz=timezone.utc)
    return dt.isoformat(timespec="milliseconds").replace("+00:00", "Z")


def select(obj, *fields):
    return {k: obj[k] for k in fields if k in obj}


class Session:
    def __init__(self, source, provider, model):
        self.source = source
        self.slug = f"{provider}-{model}"
        self.counts = Counter()
        self.shift = EPOCH - ms(source["header"]["timestamp"])
        self.cwd = Path(source["header"]["cwd"])
        if self.cwd.parts[1] not in ("Users", "home") or len(self.cwd.parts) < 5:
            raise ValueError("Unrecognized home directory")
        self.home = Path(*self.cwd.parts[:3])
        self.workspace = f"/workspace/diamonds/{model}"
        self.user = re.compile(r"(?i)(?<!\w)" + re.escape(self.home.name) + r"(?!\w)")
        self.hosts = {m[1] for s in strings(source["entries"]) if "Darwin " in s
                      for m in HOST.finditer(s)}
        self.artifacts = {}
        self.calls = {}
        self.omit = set()

    def clean(self, text):
        if isinstance(text, list):
            return [self.clean(x) for x in text]
        if isinstance(text, dict):
            return {k: self.clean(v) for k, v in text.items()}
        if not isinstance(text, str) or not text:
            return text

        def artifact(match):
            return self.artifacts.setdefault(match[0], f"capture-{len(self.artifacts)+1:03d}")

        t = text.replace(str(self.cwd), self.workspace)
        t = t.replace(str(self.cwd.parent), "/workspace/diamonds")
        t = t.replace(str(self.home), "/workspace")
        t = self.user.sub("local-user", t)
        for host in self.hosts:
            t = t.replace(host, "benchmark-host")
        t = re.sub(r"/(?:Users|home)/[^/\s'\x22]+/", "/workspace/", t)
        t = re.sub(r"(?:/private)?/var/folders/[^/\s]+/[^/\s]+(?:/T)?", "/tmp", t)
        t = t.replace("/private/tmp/", "/tmp/").replace("/.pi/skills/", "/skills/")
        t = t.replace("~/", "/workspace/").replace("Library/Caches", "cache")
        t = t.replace("/Library/", "/platform/").replace("/Applications/", "/runtime/")
        t = re.sub(r"/opt/homebrew/Cellar/[^/\s]+/[^/\s]+/", "/runtime/", t)
        t = UUID.sub("redacted-id", t)
        t = DATE.sub(artifact, t)
        t = re.sub(r"\b\d\d?/[A-Z][a-z]{2}/20\d\d\b", "[date]", t)
        t = re.sub(r"\b(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),? +\d{1,2} +[A-Z][a-z]{2} +20\d\d\b", "[date]", t)
        t = re.sub(r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) +\d{1,2}\b(?: +\d\d?:\d\d\b(?!:))?", "[date]", t)
        t = CLOCK.sub("[time]", t)
        t = re.sub(r"(?i)\b((?:p?pid|process|kill|kill -9|ps -p)[ :=#]+)\d{2,8}\b", r"\1[pid]", t)
        t = re.sub(r"\b(?:MacBook(?:Pro|Air)?|Mac|iMac)\d+,\d+\b", "[device]", t)
        t = re.sub(r"\bMac OS X [\d_.]+", "Mac OS X", t)
        t = HARDWARE.sub("[chip]", t)
        if t != text:
            self.counts["cleaned"] += 1
        return t

    def block(self, part, omit_output):
        typ = part["type"]
        # Rebuild from visible fields only. Provider signatures can contain
        # whole duplicate transcripts, including paths in unrendered fields.
        if typ == "image":
            self.counts["images"] += 1
            clean = base64.b64encode(strip_metadata(part)).decode("ascii")
            if clean != part["data"]:
                self.counts["metadata"] += 1
            return {"type": typ, "mimeType": part["mimeType"], "data": clean}
        if typ == "toolCall":
            call_id = part["id"]
            if call_id in self.calls:
                raise ValueError("Repeated tool call ID")
            self.calls[call_id] = f"tool-{len(self.calls)+1:04d}"
            args = part["arguments"]
            if part["name"] == "bash" and DIAGNOSTIC.search(args["command"]):
                self.omit.add(call_id)
            cleaned = self.clean(args)
            # Pi also records rejected edits whose arguments lack a path.
            path = args.get("path")
            if part["name"] in ("write", "edit") and path and Path(path).name in (
                    "index.html", "diamond.html", "geom.mjs", "test-geom.mjs"):
                if select(args, "content", "edits") != select(cleaned, "content", "edits"):
                    raise ValueError("Check a redaction in the recorded application source")
            return {"type": typ, "id": self.calls[call_id], "name": part["name"],
                    "arguments": cleaned}
        if typ == "thinking":
            return {"type": typ, "thinking": self.clean(part["thinking"])}
        if typ == "text":
            return {"type": typ, "text": OMITTED if omit_output else self.clean(part["text"])}
        raise ValueError(f"Unknown content type: {typ}")

    def message(self, original):
        role = original["role"]
        msg = select(original, "role", "durationMs", "model", "provider", "thinkingLevel",
                     "usage", "stopReason", "isError", "toolName")
        msg["timestamp"] = original["timestamp"] + self.shift
        if role == "system":
            msg["content"] = SYSTEM
            # Retain only the project instructions already in this repository.
            project = (ROOT / "AGENTS.md").read_text().strip()
            if project and project in original.get("sections", {}).get("project_context", ""):
                msg["sections"] = {"project_context": project}
            return msg
        omit = False
        if role == "toolResult":
            src_id = original["toolCallId"]
            msg["toolCallId"] = self.calls[src_id]
            if original["toolName"] == "bash":
                output = "\n".join(c.get("text", "") for c in original["content"])
                omit = bool(src_id in self.omit or MACHINE_TEXT.search(output))
                if not omit and INVENTORY.search(output):
                    # Some calls combine an ls listing with real test results.
                    # Drop listing lines only so the measurements stay visible.
                    original = dict(original, content=[
                        dict(c, text=INVENTORY.sub("[listing omitted]", c["text"]))
                        if c["type"] == "text" else c for c in original["content"]
                    ])
                    self.counts["listings"] += 1
            if omit:
                self.counts["diagnostics"] += 1
            elif "details" in original:
                details = select(original["details"], "diff", "patch", "firstChangedLine")
                if details:
                    msg["details"] = self.clean(details)
        if "errorMessage" in original:
            msg["errorMessage"] = "[Provider error details omitted]"
        msg["content"] = [self.block(b, omit) for b in original["content"]]
        return msg

    def export(self):
        # The eight-character event keys are local bookmarks used in eval.md.
        # They are independent of session, request and provider tool IDs.
        header = {"type": "session", "version": 3, "id": self.slug,
                  "timestamp": iso(EPOCH), "cwd": self.workspace}
        entries = []
        for src in self.source["entries"]:
            e = select(src, "type", "id", "parentId", "provider", "modelId", "thinkingLevel",
                       "targetId", "firstKeptEntryId", "tokensBefore", "usage", "fromHook")
            e["timestamp"] = iso(ms(src["timestamp"]) + self.shift)
            if e["type"] == "message":
                e["message"] = self.message(src["message"])
            elif e["type"] == "compaction":
                e["summary"] = self.clean(src["summary"])
                if "systemMessage" in src:
                    e["systemMessage"] = self.message(src["systemMessage"])
            elif e["type"] == "context_edit":
                e["replacement"] = self.clean(src["replacement"])
            elif e["type"] not in ("model_change", "thinking_level_change"):
                raise ValueError("Unreviewed entry type")
            entries.append(e)
        return {"header": header, "entries": entries, "leafId": self.source["leafId"]}

    def verify(self, data):
        entries = data["entries"]
        ids = {e["id"] for e in entries}
        if (len(entries) != len(self.source["entries"]) or len(ids) != len(entries)
                or data["leafId"] not in ids or not all(re.fullmatch("[a-f0-9]{8}", k) for k in ids)):
            raise ValueError("Invalid session tree")
        calls, results = [], []
        for e in entries:
            if any(e.get(k) is not None and e[k] not in ids
                   for k in ("parentId", "targetId", "firstKeptEntryId")):
                raise ValueError("Broken event reference")
            m = e.get("message", {})
            if "toolCallId" in m:
                results.append(m["toolCallId"])
            calls.extend(c["id"] for c in m.get("content", []) if isinstance(c, dict)
                         and c["type"] == "toolCall")
        if sorted(calls) != sorted(results) or len(calls) != len(self.calls):
            raise ValueError("Broken tool call pairing")
        text = "\n".join(strings(data))
        if (self.user.search(text) or any(h in text for h in self.hosts)
                or UUID.search(text) or MACHINE_TEXT.search(text) or FORBIDDEN.search(text)):
            raise ValueError("Possible private data remains in the decoded export")
        if (ROOT / "diamond-prompt.txt").read_text().strip() not in text:
            raise ValueError("Missing benchmark prompt")

def viewer(template, model):
    # The original viewer renders local times. Display the elapsed time instead.
    html = template.decode()
    start = html.index("      function formatTimestamp(ts)")
    end = html.index("      function replaceTabs", start)
    html = html[:start] + """      function formatTimestamp(ts) {
        const delta = Date.parse(ts) - Date.parse(header.timestamp);
        const seconds = Math.floor(Math.abs(delta) / 1000);
        const values = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
        return (delta < 0 ? '-' : '+') + values.map(n => String(n).padStart(2, '0')).join(':');
      }

""" + html[end:]
    html = html.replace("<title>Session Export</title>", f"<title>{model} · Sanitized Pi session</title>")
    html = html.replace("<h1>Session: ", "<h1>Sanitized session · ")
    html = html.replace("Date:</span>", "Duration</span>").replace(
        "header?.timestamp ? new Date(header.timestamp).toLocaleString() : 'unknown'",
        "formatTimestamp(entries[entries.length-1].timestamp).slice(1)")
    # Copying a bookmark from an offline viewer should not put the reader's
    # absolute file path on the clipboard.
    html = html.replace("return url.toString();", """if (url.protocol === 'file:') {
          return url.pathname.split('/').pop() + url.search;
        }
        return url.toString();""")
    html = html.replace("</style>", """
    #content { overflow-wrap: anywhere; }
    .info-value { min-width: 0; }
    .markdown-content table { display: block; overflow-x: auto; }
    @media (max-width: 900px) {
      #content { padding-top: 48px; }
      .help-actions button { min-height: 32px; font-size: 11px; }
      #hamburger { background: var(--container-bg); }
    }
  </style>""", 1)
    return html.encode()


def save(path, blob, check):
    if path.exists() and path.read_bytes() == blob:
        return
    if check:
        raise ValueError(f"Missing or different public copy: {path.name}")
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
        tmp.write(blob)
    Path(tmp.name).replace(path)
    path.chmod(0o644)


def build(path, target, check):
    source, template = unpack(path.read_bytes())
    if source["header"]["version"] != 3 or hashlib.sha256(template).hexdigest() not in VIEWERS:
        raise ValueError("Review this Pi format and viewer before using it")
    run = Session(source, target.parent.name, target.stem)
    data = run.export()
    run.verify(data)
    html = viewer(template, target.stem)
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()
    save(target, html.replace(DATA_TAG, DATA_TAG + base64.b64encode(payload)), check)
    run.counts.update(entries=len(data["entries"]), calls=len(run.calls))
    return run.counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="compare generated files without writing")
    check = parser.parse_args().check
    jobs = {}
    for provider in PROVIDERS:
        for path in sorted((ROOT / provider).glob("*/pi-session-*.html")):
            model = path.parent.name
            target = DEST / provider / (model + ".html")
            if target in jobs or not re.fullmatch(r"[a-zA-Z0-9._-]+", model):
                raise ValueError("Expected one export per model folder")
            jobs[target] = path
    if not jobs or set(DEST.rglob("*.html")) - set(jobs):
        raise ValueError("Check input and output session inventory")
    rows = []
    total = Counter()
    for target, path in jobs.items():
        name = target.relative_to(DEST)
        print(name, flush=True)
        counts = build(path, target, check)
        total.update(counts)
        rows.append(f"| [{name.with_suffix('')}]({name}) | {counts['entries']} | {counts['calls']} | "
                    f"{counts['images']} | {counts['diagnostics']} | {counts['listings']} |")
    report = f"""# Sanitized Pi sessions

Download an HTML file and open it locally. Each file contains its own viewer,
the edited session and its screenshots. The JSONL button exports the edited data.

These {len(rows)} benchmark runs contain {total['entries']:,} events, {total['calls']:,} tool calls and
{total['images']:,} screenshots. They retain the recorded reasoning, model names,
token and cost records, and short event keys used in the evaluations.

The public copies omit system instructions, provider signatures and request IDs.
They use substitute paths and tool identifiers. Times are relative to the start
of each run. JSONL dates use 1 January 2000 UTC as the starting point.
Screenshot pixels are unchanged. Metadata was removed from {total['metadata']} images.

The final columns count tool results where machine diagnostics were withheld
or directory listings were filtered. A tool can also have other edits such as
a substituted path. Commands are historical records and may be unsafe to run.

| Session | Events | Tool calls | Screenshots | Diagnostics omitted | Listings filtered |
|---|---:|---:|---:|---:|---:|
""" + "\n".join(rows) + "\n"
    save(DEST / "README.md", report.encode(), check)
    print("Verified" if check else "Built", len(jobs), "sessions", dict(total))


if __name__ == "__main__":
    main()
