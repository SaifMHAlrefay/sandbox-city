import sys, io, json, traceback

def _fmt_err(e, fname):
    line = None
    if isinstance(e, SyntaxError) and e.filename == fname:
        line = e.lineno
        return f"{type(e).__name__}: {e.msg}", line
    for fr in traceback.extract_tb(e.__traceback__):
        if fr.filename == fname:
            line = fr.lineno
    msg = str(e)
    return (f"{type(e).__name__}: {msg}" if msg else type(e).__name__), line

def sandbox_run(code, tests_json, limit=400000):
    tests = json.loads(tests_json)
    steps = [0]
    def tr(frame, event, arg):
        steps[0] += 1
        if steps[0] > limit:
            raise TimeoutError("ran for too long, probably an infinite loop")
        return tr
    ns = {"__name__": "__main__"}
    res = {"error": None, "line": None, "stdout": "", "tests": []}
    real_out = sys.stdout
    buf = io.StringIO()
    sys.stdout = buf
    sys.settrace(tr)
    try:
        exec(compile(code, "<your code>", "exec"), ns)
    except BaseException as e:
        res["error"], res["line"] = _fmt_err(e, "<your code>")
    finally:
        sys.settrace(None)
        sys.stdout = real_out
    res["stdout"] = buf.getvalue()
    if res["error"] is None:
        for t in tests:
            steps[0] = 0
            sys.stdout = io.StringIO()
            sys.settrace(tr)
            try:
                exec(compile(t["code"], "<check>", "exec"), ns)
                res["tests"].append({"name": t["name"], "pass": True})
            except AssertionError as e:
                res["tests"].append({"name": t["name"], "pass": False, "msg": str(e) or "check failed"})
            except BaseException as e:
                m, ln = _fmt_err(e, "<your code>")
                res["tests"].append({"name": t["name"], "pass": False, "msg": m, "line": ln})
            finally:
                sys.settrace(None)
                sys.stdout = real_out
    return json.dumps(res)
