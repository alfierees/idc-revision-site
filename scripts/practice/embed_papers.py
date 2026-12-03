"""Embed the runnable past-paper exercises into the past-paper pages.

Inserts a ```pyexercise block (id: <exercise id>) at the end of each
question's prompt, so it shows above the "Show answer" toggle. Safe to re-run:
an id already on the page is skipped. Run from anywhere:
`python3 scripts/practice/embed_papers.py`.
"""

import glob
import os
import re

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "src", "content", "past-papers",
                    "computational-thinking-python")

# (exercise id, paper number, question heading regex, sub-part heading regex or None)
# None = the exercise covers the whole question: it goes in the question's stem.
PLACES = [
    ("pp01-sort-by-digits", 1, r"Q1\b", r"a\."),
    ("pp01-left-right-digits", 1, r"Q2\b", r"a\."),
    ("pp01-binary-search-trace", 1, r"Q3\b", None),
    ("pp02-scope-predict", 2, r"Part One", r"a\."),
    ("pp02-odd-even-diff", 2, r"Item \(a\)", None),
    ("pp02-list-palindrome", 2, r"Item \(b\)", None),
    ("pp02-most-common-substring", 2, r"Item \(c\)", None),
    ("pp03-modulo-index-predict", 3, r"Part 1\b", r"Item b"),
    ("pp03-slice-copy-predict", 3, r"Part 1\b", r"Item c"),
    ("pp03-first-unique-char", 3, r"Part 2\b", r"Item a"),
    ("pp03-sum-of-lasts", 3, r"Part 2\b", r"Item b"),
    ("pp04-concert-seats", 4, r"Q1\b", None),
    ("pp04-reverse-in-place", 4, r"Q2\b", r"a\."),
    ("pp04-triples", 4, r"Q2\b", r"b\."),
    ("pp04-mystery-function", 4, r"Q3\b", None),
    ("pp04-star-triangle", 4, r"Q4\b", None),
    ("pp04-phil-dunphy-fill", 4, r"Q5\b", None),
    ("pp05-acronyms", 5, r"Q1\b", None),
    ("pp05-share-valuation", 5, r"Q2\b", None),
    ("pp05-bubble-trace", 5, r"Q3\b", None),
    ("pp05-merge-trace", 5, r"Q4\b", None),
    ("pp05-airline-fill", 5, r"Q5\b", None),
    ("pp06-second-smallest", 6, r"Q1\b", r"a\."),
    ("pp06-hotel-nights", 6, r"Q2\b", None),
    ("pp06-nested-loops-trace", 6, r"Q3\b", None),
    ("pp06-selection-sort-trace", 6, r"Q4\b", None),
    ("pp06-law-school-fill", 6, r"Q5\b", None),
    ("pp07-message-stats", 7, r"Q1\b", None),
    ("pp07-underground-functions", 7, r"Q2\b", None),
    ("pp07-trip-program", 7, r"Q2\b", r"c\."),
    ("pp07-mystery-sequence", 7, r"Q3\b", None),
    ("pp07-process-string", 7, r"Q4\b", None),
    ("pp07-employee-fill", 7, r"Q5\b", None),
]

HEADING = re.compile(r"^(#{1,6})\s+(.*)$")
ANSWER_LINE = re.compile(
    r"^(?:>\s*\[!(?:success|check|done|answer|solution)\]"
    r"|>\s*\[!warning\][-+]?[^\n]*\bAI[- ](?:written|solved)\b"
    r"|(?:\*\*|__)?(?:Official\s+|Worked\s+|Model\s+|Suggested\s+|Final\s+)?(?:answer|solution|working)s?\b[^\n]{0,40}?(?:\*\*|__)?\s*[:.—–-])",
    re.I,
)


def block(ex_id):
    return f"```pyexercise\nid: {ex_id}\n```\n"


def find_heading(lines, start, pattern, max_depth=None):
    for i in range(start, len(lines)):
        m = HEADING.match(lines[i])
        if not m:
            continue
        depth = len(m.group(1))
        if max_depth is not None and depth <= max_depth and i > start:
            return None
        if re.match(pattern, m.group(2)) and (max_depth is None or depth > max_depth):
            return i, depth
    return None


def insertion_point(lines, h):
    """End of the prompt that follows the heading at line h."""
    i = h + 1
    in_code = False
    # Quoted-question convention: the prompt is the blockquote right after the heading.
    j = i
    while j < len(lines) and not lines[j].strip():
        j += 1
    if j < len(lines) and lines[j].startswith(">") and not re.match(r">\s*\[!", lines[j]):
        while j < len(lines) and lines[j].startswith(">"):
            j += 1
        return j
    for k in range(i, len(lines)):
        ln = lines[k]
        if ln.startswith("```"):
            in_code = not in_code
            continue
        if in_code:
            continue
        if HEADING.match(ln) or ANSWER_LINE.match(ln):
            return k
    return len(lines)


def main():
    files = {int(re.search(r"pp-0?(\d+)-", os.path.basename(f)).group(1)): f
             for f in glob.glob(os.path.join(ROOT, "pp-*.md"))}
    added = 0
    for ex_id, n, qre, sre in PLACES:
        path = files[n]
        text = open(path).read()
        if f"id: {ex_id}\n" in text:
            continue
        lines = text.split("\n")
        q = find_heading(lines, 0, qre)
        if not q:
            raise SystemExit(f"{ex_id}: no heading /{qre}/ in {os.path.basename(path)}")
        h = q[0]
        if sre:
            s = find_heading(lines, q[0], sre, max_depth=q[1])
            if not s:
                raise SystemExit(f"{ex_id}: no sub-part /{sre}/ under /{qre}/")
            h = s[0]
        at = insertion_point(lines, h)
        # Keep one blank line either side.
        while at > 0 and not lines[at - 1].strip():
            at -= 1
        lines[at:at] = ["", *block(ex_id).rstrip("\n").split("\n")]
        open(path, "w").write("\n".join(lines))
        added += 1
    print(f"embedded {added} exercises")


if __name__ == "__main__":
    main()
