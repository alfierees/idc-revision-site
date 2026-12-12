"""Runs student code for the in-browser Python boxes.

The same file runs in two places:
  * in the browser, inside Pyodide (see py.worker.ts), and
  * under CPython in tests/practice-exercises.test.ts, which checks every
    exercise's solution against its own tests.

Every entry point takes and returns JSON strings so the JS side stays simple.
"""

import ast
import builtins
import copy
import io
import json
import linecache
import math
import random
import sys
import traceback

MAIN = "<main>"
OUT_LIMIT = 200_000
STEP_LIMIT = 1000


class NeedInput(BaseException):
    """input() was called and no typed line is waiting. BaseException so a
    student's `except Exception` can't swallow it."""

    def __init__(self, prompt):
        super().__init__(prompt)
        self.prompt = prompt


class OutputLimit(BaseException):
    pass


class StepLimit(BaseException):
    pass


class Out(io.TextIOBase):
    def __init__(self, sink=None, mute=False):
        self.parts = []
        self.size = 0
        self.sink = sink
        self.mute = mute

    def writable(self):
        return True

    def write(self, s):
        s = str(s)
        if self.mute:
            return len(s)
        self.size += len(s)
        if self.size > OUT_LIMIT:
            raise OutputLimit()
        self.parts.append(s)
        if self.sink is not None:
            self.sink(s)
        return len(s)

    def flush(self):
        pass

    def getvalue(self):
        return "".join(self.parts)


def _register_source(code, name=MAIN):
    linecache.cache[name] = (len(code), None, code.splitlines(True), name)


def format_error(e):
    tb = traceback.extract_tb(e.__traceback__)
    frames = [f for f in tb if f.filename == MAIN]
    line = frames[-1].lineno if frames else None
    if isinstance(e, SyntaxError) and e.filename == MAIN:
        line = e.lineno
    parts = []
    if frames:
        parts.append("Traceback (most recent call last):")
        for f in frames:
            where = "" if f.name == "<module>" else f", in {f.name}"
            parts.append(f"  Line {f.lineno}{where}")
            if f.line:
                parts.append(f"    {f.line.strip()}")
    only = "".join(traceback.format_exception_only(type(e), e)).rstrip()
    only = only.replace(f'File "{MAIN}", line', "Line").replace('File "<test>", line', "Test line")
    parts.append(only)
    return {
        "type": type(e).__name__,
        "message": str(e),
        "text": "\n".join(parts),
        "line": line,
    }


class _Patched:
    """Swaps stdout/stderr/input for one run and puts them back afterwards."""

    def __init__(self, out, queue, interactive, echo):
        self.out = out
        self.queue = queue
        self.interactive = interactive
        self.echo = echo

    def _input(self, prompt=""):
        self.out.write(str(prompt))
        if self.queue:
            value = self.queue.pop(0)
            if self.echo:
                self.out.write(value + "\n")
            return value
        if self.interactive:
            raise NeedInput(str(prompt))
        raise EOFError("input() was called, but there is no more input to read")

    def __enter__(self):
        self.saved = (sys.stdout, sys.stderr, builtins.input)
        sys.stdout = self.out
        sys.stderr = self.out
        builtins.input = self._input
        return self

    def __exit__(self, *exc):
        sys.stdout, sys.stderr, builtins.input = self.saved
        return False


def _fresh_ns():
    return {"__name__": "__main__", "__builtins__": builtins}


def _run_prelude(prelude, ns, out):
    """Earlier examples on the page that this one depends on: run silently.
    Returns (missing, failure): the name the prelude itself was missing (it
    builds on an example further up the page), so the page can pull that one
    in too; or, for any other error, a one-line "Type: message" so the page
    can say an earlier example broke (e.g. one the student edited)."""
    if not prelude:
        return None, None
    was = out.mute
    out.mute = True
    try:
        exec(compile(prelude, "<prelude>", "exec"), ns)
    except NameError as e:
        return getattr(e, "name", None), None
    except BaseException as e:  # noqa: BLE001
        return None, f"{type(e).__name__}: {e}".replace("`", "'")[:160]
    finally:
        out.mute = was
    return None, None


def _collect_figures():
    figs = []
    plt = sys.modules.get("matplotlib.pyplot")
    if plt is None:
        return figs
    import base64

    for num in plt.get_fignums():
        buf = io.BytesIO()
        plt.figure(num).savefig(buf, format="png", dpi=110, bbox_inches="tight")
        figs.append(base64.b64encode(buf.getvalue()).decode("ascii"))
    plt.close("all")
    return figs


def _clean_modules(before):
    # Student-defined modules written to the virtual disk (e.g. patient.py)
    # should be re-imported fresh on the next run.
    for name in list(sys.modules):
        if name not in before:
            mod = sys.modules.get(name)
            path = getattr(mod, "__file__", "") or ""
            if path.startswith("/home/pyodide"):
                del sys.modules[name]


def _exec_notebook(code, ns):
    """Run like a notebook cell: if the last statement is an expression, print
    its value afterwards (as Jupyter/Colab does). Same rules as Jupyter: None
    isn't shown and a trailing semicolon hides the value. Matplotlib objects
    aren't shown either, since the figure itself appears below the output."""
    tree = ast.parse(code, MAIN)
    last = tree.body[-1] if tree.body else None
    after_last = code.splitlines()[last.end_lineno - 1][last.end_col_offset :] if isinstance(last, ast.Expr) else ""
    if not isinstance(last, ast.Expr) or after_last.lstrip().startswith(";"):
        exec(compile(code, MAIN, "exec"), ns)
        return
    exec(compile(ast.Module(body=tree.body[:-1], type_ignores=[]), MAIN, "exec"), ns)
    value = eval(compile(ast.Expression(body=last.value), MAIN, "eval"), ns)
    if value is None or type(value).__module__.startswith("matplotlib"):
        return
    print(repr(value))


def run(req_json, sink=None):
    req = json.loads(req_json)
    code = req["code"]
    out = Out(sink)
    ns = _fresh_ns()
    result = {"ok": True}
    prelude_missing = prelude_failure = None
    before = set(sys.modules)
    _register_source(code)
    with _Patched(out, list(req.get("stdin") or []), req.get("interactive", True), echo=True):
        random.seed(req.get("seed", 0))
        try:
            prelude_missing, prelude_failure = _run_prelude(req.get("prelude"), ns, out)
            if req.get("notebook"):
                _exec_notebook(code, ns)
            else:
                exec(compile(code, MAIN, "exec"), ns)
        except NeedInput as e:
            result = {"ok": False, "needInput": True, "prompt": e.prompt}
        except OutputLimit:
            result = {
                "ok": False,
                "error": {
                    "type": "OutputLimit",
                    "message": "",
                    "text": "Stopped: the program printed too much output (is a loop running forever?)",
                    "line": None,
                },
            }
        except SystemExit:
            pass
        except BaseException as e:  # noqa: BLE001 - we report every error
            result = {"ok": False, "error": format_error(e)}
    if prelude_missing:
        result["preludeMissing"] = prelude_missing
    if prelude_failure:
        result["preludeFailure"] = prelude_failure
    result["stdout"] = out.getvalue()
    try:
        result["figures"] = _collect_figures()
    except BaseException:  # noqa: BLE001
        result["figures"] = []
    _clean_modules(before)
    return json.dumps(result)


# ---------------------------------------------------------------- tracing


def _short(value, limit=90):
    try:
        cls = type(value)
        if isinstance(value, type):
            return f"class {value.__name__}"
        if callable(value) and hasattr(value, "__code__"):
            args = ", ".join(value.__code__.co_varnames[: value.__code__.co_argcount])
            return f"function {value.__name__}({args})"
        if cls.__repr__ is object.__repr__ and hasattr(value, "__dict__"):
            inner = ", ".join(f"{k}={_short(v, 30)}" for k, v in vars(value).items())
            text = f"{cls.__name__}({inner})"
        else:
            text = repr(value)
    except BaseException:  # noqa: BLE001
        text = "<unprintable>"
    if len(text) > limit:
        text = text[: limit - 1] + "…"
    return text


def _type_name(value):
    if isinstance(value, type):
        return "class"
    if callable(value) and hasattr(value, "__code__"):
        return "function"
    return type(value).__name__


def _vars(mapping, is_global):
    rows = []
    for k, v in list(mapping.items()):
        if k.startswith("__"):
            continue
        if is_global and type(v).__name__ == "module":
            continue
        if is_global and k in ("In", "Out"):
            continue
        rows.append({"name": k, "value": _short(v), "type": _type_name(v)})
    return rows


# ------------------------------------------------------------------ step explanations
#
# For the step-through view: what each line does behind the scenes, worked out
# with the real values (n % m == 0 -> 13 % 4 == 0 -> 1 == 0 -> False), and where
# each loop pass starts, so the view can step a whole pass at a time.
# Only side-effect-free expressions are evaluated; anything else just gets its
# outcome, read from where the program went next.

_SAFE_CALLS = {"len", "abs", "round", "int", "float", "str", "bool", "type", "ord", "chr", "divmod", "pow",
               "min", "max", "sum", "sorted", "list", "tuple", "set", "range"}
_CONSUMING_CALLS = {"min", "max", "sum", "sorted", "list", "tuple", "set"}
_SAFE_STR_METHODS = {"isnumeric", "isdigit", "isalpha", "isalnum", "isupper", "islower", "isspace", "lower",
                     "upper", "strip", "lstrip", "rstrip", "startswith", "endswith", "count", "find", "replace",
                     "split", "join", "title", "capitalize"}
_SAFE_NODES = (ast.BoolOp, ast.BinOp, ast.UnaryOp, ast.Compare, ast.Name, ast.Constant, ast.Subscript, ast.Slice,
               ast.Tuple, ast.List, ast.IfExp, ast.Call, ast.Attribute, ast.keyword, ast.expr_context,
               ast.operator, ast.boolop, ast.unaryop, ast.cmpop)
_STAGE_MAX = 90


class _SourceMap:
    """Statements by line, loop headers and loop body line ranges for the traced code."""

    def __init__(self, code):
        self.code = code
        self.stmts = {}
        self.loops = {}
        try:
            tree = ast.parse(code)
        except SyntaxError:
            return
        for node in ast.walk(tree):
            if isinstance(node, ast.stmt) and node.lineno not in self.stmts:
                self.stmts[node.lineno] = node
            if isinstance(node, (ast.While, ast.For)) and node.body:
                self.loops[node.lineno] = _body_range(node.body)

    def in_loop_body(self, line):
        return any(start <= line <= end for start, end in self.loops.values())

    def source(self, node):
        return ast.get_source_segment(self.code, node) or ast.unparse(node)


def _body_range(body):
    return (body[0].lineno, max(getattr(stmt, "end_lineno", stmt.lineno) or stmt.lineno for stmt in body))


def _lookup(name, frame_globals, frame_locals):
    if name in frame_locals:
        return frame_locals[name]
    if name in frame_globals:
        return frame_globals[name]
    return getattr(builtins, name, None)


_PLAIN_SCALARS = (int, float, complex, bool, str, bytes, type(None))


def _plain(value, budget=None):
    """True when operating on value can't run user code (built-in data only),
    so re-evaluating an expression over it has no side effects."""
    if budget is None:
        budget = [2000]
    budget[0] -= 1
    if budget[0] < 0:
        return False
    t = type(value)
    if t in _PLAIN_SCALARS or t is range:
        return True
    if t in (list, tuple, set, frozenset):
        return all(_plain(v, budget) for v in value)
    if t is dict:
        return all(_plain(k, budget) and _plain(v, budget) for k, v in value.items())
    return False


def _is_safe(expr, frame_globals, frame_locals):
    for node in ast.walk(expr):
        if not isinstance(node, _SAFE_NODES):
            return False
        if isinstance(node, ast.Name) and not _is_call_target(expr, node):
            try:
                value = _lookup(node.id, frame_globals, frame_locals)
            except BaseException:  # noqa: BLE001
                return False
            if not _plain(value):
                return False
        if isinstance(node, ast.Call):
            func = node.func
            if isinstance(func, ast.Name):
                if func.id not in _SAFE_CALLS or _lookup(func.id, frame_globals, frame_locals) is not getattr(builtins, func.id):
                    return False
                if func.id in _CONSUMING_CALLS:
                    for arg in node.args:
                        if isinstance(arg, ast.Name) and hasattr(_lookup(arg.id, frame_globals, frame_locals), "__next__"):
                            return False
                        if not isinstance(arg, (ast.Name, ast.Constant, ast.List, ast.Tuple)):
                            return False
            elif isinstance(func, ast.Attribute):
                if func.attr not in _SAFE_STR_METHODS or not isinstance(func.value, (ast.Name, ast.Constant)):
                    return False
                owner = func.value.value if isinstance(func.value, ast.Constant) else _lookup(func.value.id, frame_globals, frame_locals)
                if not isinstance(owner, str):
                    return False
            else:
                return False
    return True


def _is_call_target(expr, name):
    return any(isinstance(n, ast.Call) and n.func is name for n in ast.walk(expr))


def _display(value):
    text = _short(value, 30)
    if isinstance(value, (int, float)) and not isinstance(value, bool) and value < 0:
        text = f"({text})"
    return text


def _stages(expr, source_text, frame_globals, frame_locals):
    """[source, with names replaced by values, ..., final value], one evaluation
    level per stage. None when the expression isn't safe to evaluate."""
    if not _is_safe(expr, frame_globals, frame_locals):
        return None
    heights = {}
    values = {}
    keep_as_is = set()
    for node in ast.walk(expr):
        if isinstance(node, ast.Call):
            keep_as_is.add(id(node.func))

    def children(node):
        kids = []
        for child in ast.iter_child_nodes(node):
            if isinstance(child, ast.keyword):
                kids.append(child.value)
            elif isinstance(child, ast.expr):
                kids.append(child)
        return kids

    def measure(node):
        kids = children(node)
        heights[id(node)] = 0 if not kids else 1 + max(measure(kid) for kid in kids)
        return heights[id(node)]

    measure(expr)
    for node in ast.walk(expr):
        if isinstance(node, ast.expr) and id(node) not in keep_as_is and not isinstance(node, ast.Constant):
            if isinstance(node, ast.Attribute) and id(node) in keep_as_is:
                continue
            try:
                compiled = compile(ast.fix_missing_locations(ast.Expression(body=copy.deepcopy(node))), "<explain>", "eval")
                values[id(node)] = eval(compiled, frame_globals, frame_locals)
            except BaseException:  # noqa: BLE001
                if node is expr:
                    return None

    def build(node, level):
        if (isinstance(node, ast.expr) and id(node) in values and heights[id(node)] <= level):
            return ast.Name(id=_display(values[id(node)]), ctx=ast.Load())
        new_node = copy.copy(node)
        for field, old in ast.iter_fields(node):
            if isinstance(old, list):
                setattr(new_node, field, [build(item, level) if isinstance(item, ast.AST) else item for item in old])
            elif isinstance(old, ast.AST):
                setattr(new_node, field, build(old, level))
        return new_node

    stages = [source_text]
    for level in range(0, heights[id(expr)] + 1):
        try:
            text = ast.unparse(build(expr, level))
        except BaseException:  # noqa: BLE001
            continue
        if text != stages[-1]:
            stages.append(text)
    final = _display(values[id(expr)])
    if stages[-1] != final:
        stages.append(final)
    if len(stages) > 4:
        stages = stages[:2] + stages[-1:]
    if any(len(stage) > _STAGE_MAX for stage in stages):
        stages = [source_text, final]
    return stages


def _explain_line(source_map, frame, line):
    """What this line will do, worked out with the values it is about to use."""
    node = source_map.stmts.get(line)
    if node is None:
        return None
    frame_globals = frame.f_globals
    frame_locals = dict(frame.f_locals)
    if isinstance(node, (ast.While, ast.If)):
        info = {"kind": "while" if isinstance(node, ast.While) else "if", "body": list(_body_range(node.body))}
        if isinstance(node, ast.If) and node.orelse:
            info["orelse"] = "elif" if len(node.orelse) == 1 and isinstance(node.orelse[0], ast.If) and source_map.code.splitlines()[node.orelse[0].lineno - 1].lstrip().startswith("elif") else "else"
        stages = _stages(node.test, source_map.source(node.test), frame_globals, frame_locals)
        if stages:
            info["stages"] = stages
        return info
    if isinstance(node, ast.For):
        targets = [n.id for n in ast.walk(node.target) if isinstance(n, ast.Name)]
        return {"kind": "for", "body": list(_body_range(node.body)), "targets": targets}
    if isinstance(node, ast.AugAssign) and isinstance(node.target, ast.Name):
        name = node.target.id
        combined = ast.BinOp(left=ast.Name(id=name, ctx=ast.Load()), op=node.op, right=node.value)
        ast.copy_location(combined, node)
        stages = _stages(combined, ast.unparse(combined), frame_globals, frame_locals)
        if stages:
            return {"kind": "assign", "stages": [source_map.source(node)] + [f"{name} = {stage}" for stage in stages[1:]]}
        return None
    if isinstance(node, ast.Assign) and all(isinstance(t, ast.Name) for t in node.targets):
        if isinstance(node.value, ast.Constant):
            return None
        names = " = ".join(t.id for t in node.targets)
        stages = _stages(node.value, source_map.source(node.value), frame_globals, frame_locals)
        if stages and len(stages) > 1:
            return {"kind": "assign", "stages": [source_map.source(node)] + [f"{names} = {stage}" for stage in stages[1:]]}
        return None
    if isinstance(node, ast.Break):
        return {"kind": "note", "note": "break: leave the loop straight away"}
    if isinstance(node, ast.Continue):
        return {"kind": "note", "note": "continue: skip the rest of this pass and go back to the loop check"}
    return None


def _lines_text(start, end):
    return f"line {start}" if start == end else f"lines {start} to {end}"


def _finish_explanations(steps, source_map):
    """Turn each condition into its outcome by looking at where the program went
    next, number the passes of each loop, and drop the working fields."""
    pass_counts = {}
    for index, step in enumerate(steps):
        info = step.pop("_explain", None)
        depth = len(step["frames"])
        if step["event"] == "line" and step["line"] is not None:
            for key in list(pass_counts):
                key_depth, header = key
                start, end = source_map.loops.get(header, (0, -1))
                if key_depth == depth and step["line"] != header and not (start <= step["line"] <= end):
                    del pass_counts[key]
        if not info:
            continue
        kind = info["kind"]
        explain = {}
        if "stages" in info:
            explain["stages"] = info["stages"]
        if kind in ("while", "if", "for"):
            went_to = None
            for later in steps[index + 1:]:
                later_depth = len(later["frames"])
                if later_depth > depth:
                    continue
                if later_depth == depth and later["event"] == "line":
                    went_to = later
                break
            start, end = info["body"]
            entered = went_to is not None and went_to["line"] is not None and start <= went_to["line"] <= end
            if kind == "while":
                prefix = "" if "stages" in info else ("The condition is True, " if entered else "The condition is False, ")
                explain["note"] = prefix + ("so the loop body runs" if entered else "so the loop ends")
                step["loop"] = "pass" if entered else "exit"
            elif kind == "for":
                if entered:
                    targets = {var["name"]: var["value"] for var in went_to["frames"][-1]["vars"]}
                    shown = ", ".join(f"{name} = {targets[name]}" for name in info["targets"] if name in targets)
                    explain["note"] = f"takes the next value: {shown}" if shown else "takes the next value"
                else:
                    explain["note"] = "no values left, so the loop ends"
                step["loop"] = "pass" if entered else "exit"
            else:
                prefix = "" if "stages" in info else ("The condition is True, " if entered else "The condition is False, ")
                if entered:
                    explain["note"] = prefix + f"so {_lines_text(start, end)} " + ("runs" if start == end else "run")
                elif info.get("orelse") == "elif":
                    explain["note"] = prefix + "so Python checks the elif"
                elif info.get("orelse") == "else":
                    explain["note"] = prefix + "so the else block runs"
                else:
                    explain["note"] = prefix + f"so {_lines_text(start, end)} " + ("is skipped" if start == end else "are skipped")
            if step.get("loop") == "pass":
                key = (depth, step["line"])
                pass_counts[key] = pass_counts.get(key, 0) + 1
                step["pass"] = pass_counts[key]
        elif "note" in info:
            explain["note"] = info["note"]
        if explain:
            step["explain"] = explain


def trace(req_json):
    req = json.loads(req_json)
    code = req["code"]
    out = Out()
    ns = _fresh_ns()
    steps = []
    before = set(sys.modules)
    _register_source(code)
    source_map = _SourceMap(code)

    def snap(frame, event, arg):
        chain = []
        f = frame
        while f is not None:
            if f.f_code.co_filename == MAIN:
                chain.append(f)
            f = f.f_back
        chain.reverse()
        frames = []
        for f in chain:
            is_mod = f.f_code.co_name == "<module>"
            frames.append({
                "name": "Global" if is_mod else f.f_code.co_name + "()",
                "vars": _vars(f.f_globals if is_mod else dict(f.f_locals), is_mod),
            })
        step = {"line": frame.f_lineno, "event": event, "frames": frames, "out": out.size}
        if event == "return" and frame.f_code.co_name != "<module>":
            step["ret"] = _short(arg)
        if event == "line":
            # A new loop pass (or any line outside every loop) starts a group.
            step["group"] = frame.f_lineno in source_map.loops or not any(
                source_map.in_loop_body(f.f_lineno) for f in chain)
            try:
                step["_explain"] = _explain_line(source_map, frame, frame.f_lineno)
            except BaseException:  # noqa: BLE001
                step["_explain"] = None
        steps.append(step)
        if len(steps) >= STEP_LIMIT:
            raise StepLimit()

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != MAIN:
            return None
        if event in ("line", "return"):
            snap(frame, event, arg)
        return tracer

    result = {"ok": True}
    prelude_missing = prelude_failure = None
    with _Patched(out, list(req.get("stdin") or []), False, echo=True):
        random.seed(req.get("seed", 0))
        try:
            prelude_missing, prelude_failure = _run_prelude(req.get("prelude"), ns, out)
            compiled = compile(code, MAIN, "exec")
            sys.settrace(tracer)
            try:
                exec(compiled, ns)
            finally:
                sys.settrace(None)
        except StepLimit:
            result = {"ok": False, "limit": True}
        except OutputLimit:
            result = {"ok": False, "limit": True}
        except SystemExit:
            pass
        except BaseException as e:  # noqa: BLE001
            result = {"ok": False, "error": format_error(e)}
    # The module frame's own "return" step adds nothing; show a final state.
    if steps and steps[-1]["event"] == "return" and len(steps[-1]["frames"]) == 1:
        steps.pop()
    _finish_explanations(steps, source_map)
    steps.append({
        "line": None,
        "event": "end",
        "group": True,
        "frames": [{"name": "Global", "vars": _vars(ns, True)}],
        "out": out.size,
    })
    result["steps"] = steps
    if prelude_missing:
        result["preludeMissing"] = prelude_missing
    result["stdout"] = out.getvalue()
    _clean_modules(before)
    return json.dumps(result)


# ------------------------------------------------------------------ tests


def _norm_out(text):
    lines = [ln.rstrip() for ln in str(text).replace("\r\n", "\n").split("\n")]
    while lines and lines[-1] == "":
        lines.pop()
    return "\n".join(lines)


def _same(got, expected):
    """Equality for test results: floats compare with a tolerance, True is not
    1, and a tuple is not a list."""
    if isinstance(expected, bool) or isinstance(got, bool):
        return type(got) is type(expected) and got == expected
    if isinstance(expected, (int, float)) and isinstance(got, (int, float)):
        if isinstance(expected, float) or isinstance(got, float):
            return math.isclose(got, expected, rel_tol=1e-6, abs_tol=1e-9)
        return got == expected
    if isinstance(expected, (list, tuple)):
        return type(got) is type(expected) and len(got) == len(expected) and all(
            _same(a, b) for a, b in zip(got, expected)
        )
    if isinstance(expected, dict):
        return isinstance(got, dict) and got.keys() == expected.keys() and all(
            _same(got[k], expected[k]) for k in expected
        )
    try:
        return bool(got == expected)
    except BaseException:  # noqa: BLE001
        return False


def _test_name(t, i):
    if t.get("name"):
        return t["name"]
    if "call" in t:
        return t["call"]
    if t.get("stdin"):
        return "input " + ", ".join(repr(s) for s in t["stdin"])
    return f"Test {i + 1}"


def run_tests(req_json):
    req = json.loads(req_json)
    code = req["code"]
    tests = req.get("tests") or []
    setup = req.get("setup") or ""
    _register_source(code)
    try:
        compile(code, MAIN, "exec")
    except SyntaxError as e:
        return json.dumps({"ok": False, "syntax": format_error(e), "results": []})

    results = []
    for i, t in enumerate(tests):
        before = set(sys.modules)
        out = Out()
        ns = _fresh_ns()
        res = {"name": _test_name(t, i), "pass": False}
        if "call" in t:
            res["call"] = t["call"]
        if t.get("stdin"):
            res["stdin"] = t["stdin"]
        stdin = list(t.get("stdin") or [])
        # A function test feeds its input to the call, not to the program's
        # main part (which may ask for input of its own as the file runs).
        is_call = "call" in t
        with _Patched(out, [] if is_call else stdin, False, echo=False) as patched:
            random.seed(req.get("seed", 0))
            try:
                if setup:
                    exec(compile(setup, "<setup>", "exec"), ns)
                try:
                    exec(compile(code, MAIN, "exec"), ns)
                except (EOFError, NeedInput):
                    # A function test on a whole program: the main part
                    # asked for input the test doesn't give. Everything
                    # defined before that point is still there to test.
                    if not is_call and (stdin or "check" not in t):
                        raise
                passed = True
                if is_call:
                    patched.queue[:] = stdin
                    printed_before = out.size
                    got = eval(compile(t["call"], "<test>", "eval"), ns)
                    expected = eval(t["expect"], {"__builtins__": builtins})
                    res["got"] = _short(got, 300)
                    res["expected"] = _short(expected, 300)
                    if not _same(got, expected):
                        passed = False
                        if got is None and out.size > printed_before:
                            res["printedInstead"] = True
                if "check" in t:
                    try:
                        exec(compile(t["check"], "<test>", "exec"), ns)
                    except AssertionError as e:
                        passed = False
                        res["detail"] = str(e) or "The check failed."
                if "stdout" in t:
                    res["expectedOut"] = _norm_out(t["stdout"])
                    if _norm_out(out.getvalue()) != res["expectedOut"]:
                        passed = False
                if "contains" in t:
                    missing = [s for s in t["contains"] if str(s) not in out.getvalue()]
                    if missing:
                        passed = False
                        res["detail"] = "Output should include: " + ", ".join(repr(s) for s in missing)
                res["pass"] = passed
            except OutputLimit:
                res["error"] = {"type": "OutputLimit", "message": "", "line": None,
                                "text": "Too much output (is a loop running forever?)"}
            except SystemExit:
                res["error"] = {"type": "SystemExit", "message": "", "line": None,
                                "text": "The program called exit() before the test could finish."}
            except BaseException as e:  # noqa: BLE001
                res["error"] = format_error(e)
        res["stdout"] = out.getvalue()[:3000]
        if t.get("hidden"):
            res["hidden"] = True
        results.append(res)
        _clean_modules(before)
    return json.dumps({"ok": bool(results) and all(r["pass"] for r in results), "results": results})


def run_cli():
    """CPython entry for the test suite: `python3 harness.py <op>` with the
    request on stdin, result JSON on stdout."""
    op = sys.argv[1]
    req = sys.stdin.read()
    real_out = sys.stdout
    fn = {"run": run, "trace": trace, "test": run_tests}[op]
    res = fn(req) if op != "run" else run(req, None)
    real_out.write(res)


if __name__ == "__main__":
    run_cli()
