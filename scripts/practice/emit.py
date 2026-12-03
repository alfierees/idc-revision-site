"""Helpers for authoring practice exercises as Python data.

Each exercise is a dict; `write_exercise` turns it into
src/content/practice/<subject>/<id>.md with YAML frontmatter (multi-line
strings as literal blocks) and the prompt as the markdown body. The batch
files next to this one (l01_l03.py, ...) call it; run them with
`python3 scripts/practice/<batch>.py`. The files they write are the source of
truth after that and can be edited by hand.
"""

import json
import os
import textwrap

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "src", "content")
SUBJECT = "computational-thinking-python"

ORDER = [
    "title", "kind", "level", "lecture", "order", "topics", "source", "paper", "mock",
    "starter", "solution", "code", "output", "options", "distractors", "setup", "tests", "hints", "explanation",
]


def _scalar(v, indent):
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return str(v)
    s = str(v)
    if "\n" in s:
        body = s if s.endswith("\n") else s + "\n"
        chomp = "" if s.endswith("\n") and not s.endswith("\n\n") else "-"
        if s.endswith("\n\n"):
            chomp = "+"
        pad = " " * (indent + 2)
        lines = [pad + ln if ln else "" for ln in body.rstrip("\n").split("\n")]
        # Literal blocks can't start with a space-indented line unless an
        # indentation indicator is given.
        ind = "2" if body[:1] == " " else ""
        return f"|{ind}{chomp}\n" + "\n".join(lines)
    return json.dumps(s, ensure_ascii=False)


def _emit(key, v, indent=0):
    pad = " " * indent
    if isinstance(v, list):
        if not v:
            return f"{pad}{key}: []"
        out = [f"{pad}{key}:"]
        for item in v:
            if isinstance(item, dict):
                first = True
                for k, iv in item.items():
                    prefix = f"{pad}  - " if first else f"{pad}    "
                    if isinstance(iv, list):
                        out.append(f"{prefix}{k}: [" + ", ".join(json.dumps(str(x), ensure_ascii=False) for x in iv) + "]")
                    else:
                        out.append(f"{prefix}{k}: {_scalar(iv, indent + 4)}")
                    first = False
            else:
                out.append(f"{pad}  - {_scalar(item, indent + 2)}")
        return "\n".join(out)
    return f"{pad}{key}: {_scalar(v, indent)}"


def dedent(s):
    return textwrap.dedent(s).lstrip("\n")


def write_exercise(ex, subject=SUBJECT):
    ex = dict(ex)
    ex_id = ex.pop("id")
    prompt = dedent(ex.pop("prompt")).strip() + "\n"
    for k in ("starter", "solution", "code", "setup", "explanation"):
        if k in ex and isinstance(ex[k], str):
            ex[k] = dedent(ex[k])
    if "output" in ex:
        ex["output"] = dedent(ex["output"]).rstrip("\n")
    for t in ex.get("tests", []):
        for k in ("check", "stdout"):
            if k in t:
                t[k] = dedent(t[k])
    ex["hints"] = [dedent(h).strip() for h in ex.get("hints", [])]
    lines = ["---", _emit("title", ex.pop("title")), f"subject: {subject}"]
    for k in ORDER:
        if k in ex:
            lines.append(_emit(k, ex.pop(k)))
    if ex:
        raise ValueError(f"{ex_id}: unknown keys {list(ex)}")
    lines.append("---")
    folder = os.path.join(ROOT, "practice", subject)
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, f"{ex_id}.md"), "w") as f:
        f.write("\n".join(lines) + "\n\n" + prompt)
    return ex_id


def write_all(exercises):
    ids = [write_exercise(e) for e in exercises]
    print(f"wrote {len(ids)}: {', '.join(ids)}")
