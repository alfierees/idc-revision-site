"""Runs student code for the in-browser Python boxes.

The same file runs in two places:
  * in the browser, inside Pyodide (see py.worker.ts), and
  * under CPython in tests/practice-exercises.test.ts, which checks every
    exercise's solution against its own tests.

Every entry point takes and returns JSON strings so the JS side stays simple.
"""

import builtins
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
    """Earlier examples on the page that this one depends on: run silently."""
    if not prelude:
        return
    was = out.mute
    out.mute = True
    try:
        exec(compile(prelude, "<prelude>", "exec"), ns)
    except BaseException:
        pass
    finally:
        out.mute = was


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


def run(req_json, sink=None):
    req = json.loads(req_json)
    code = req["code"]
    out = Out(sink)
    ns = _fresh_ns()
    result = {"ok": True}
    before = set(sys.modules)
    _register_source(code)
    with _Patched(out, list(req.get("stdin") or []), req.get("interactive", True), echo=True):
        random.seed(req.get("seed", 0))
        try:
            _run_prelude(req.get("prelude"), ns, out)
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


def trace(req_json):
    req = json.loads(req_json)
    code = req["code"]
    out = Out()
    ns = _fresh_ns()
    steps = []
    before = set(sys.modules)
    _register_source(code)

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
    with _Patched(out, list(req.get("stdin") or []), False, echo=True):
        random.seed(req.get("seed", 0))
        try:
            _run_prelude(req.get("prelude"), ns, out)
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
    steps.append({
        "line": None,
        "event": "end",
        "frames": [{"name": "Global", "vars": _vars(ns, True)}],
        "out": out.size,
    })
    result["steps"] = steps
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
