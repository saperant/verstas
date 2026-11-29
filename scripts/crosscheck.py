"""Record the output of the Python woodcalc for random inputs.

The TypeScript port must produce the same text. Run from this repository with
the Python package importable, e.g.

    ../woodcalc/.venv/bin/python scripts/crosscheck.py ../woodcalc/src

and commit tests/fixtures/python.json. `npm test` compares against it.
"""

import contextlib
import io
import json
import os
import random
import sys
import tempfile

sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else "../woodcalc/src")

from woodcalc import cli, i18n  # noqa: E402

FIELDS = {
    # option, kind: same tables as src/core/forms.ts (only what the cases use)
    "frame": [("--unit", "text"), ("--length", "text"), ("--height", "text"), ("--spacing", "text"),
              ("--thickness", "text"), ("--profile", "text"), ("--stock", "list"), ("--opening", "repeat"),
              ("--header-depth", "text"), ("--header-plies", "text"), ("--header-profile", "text"),
              ("--header-stock", "list"), ("--bottom-plates", "text"), ("--top-plates", "text"),
              ("--kerf", "text"), ("--trim", "text")],
    "deck": [("--unit", "text"), ("--length", "text"), ("--width", "text"), ("--board-width", "text"),
             ("--gap", "text"), ("--joist-spacing", "text"), ("--screws", "text"), ("--profile", "text"),
             ("--stock", "list"), ("--joist-profile", "text"), ("--joist-stock", "list"), ("--kerf", "text"),
             ("--trim", "text")],
    "clad": [("--unit", "text"), ("--width", "text"), ("--height", "text"), ("--board-width", "text"),
             ("--overlap", "text"), ("--horizontal", "check"), ("--support-spacing", "text"),
             ("--fixings", "text"), ("--profile", "text"), ("--stock", "list"), ("--kerf", "text"),
             ("--trim", "text")],
    "span": [("", "positional"), ("--class", "text"), ("--spacing", "list"), ("--dead", "text"),
             ("--live", "text"), ("--use", "text"), ("--duration", "text"), ("--service-class", "text"),
             ("--psi2", "text"), ("--load-sharing", "check"), ("--annex", "text"),
             ("--reliability-class", "text"), ("--gamma-m", "text"), ("--inst-limit", "text"),
             ("--fin-limit", "text"), ("--min-frequency", "text"), ("--unit-load-limit", "text"),
             ("--deck-ei", "text"), ("--floor-width", "text"), ("--room-factor", "text")],
}


def build_argv(command, values):
    argv, positional = [command], []
    for option, kind in FIELDS[command]:
        key = option.lstrip("-") or "positional"
        value = values.get(key)
        if kind == "check":
            if value:
                argv.append(option)
            continue
        text = str(value).strip() if value not in (None, "") else ""
        if not text:
            continue
        parts = text.split()
        if kind == "positional":
            positional += parts
        elif kind == "list":
            argv += [option, *parts]
        elif kind == "repeat":
            for part in parts:
                argv += [option, part]
        else:
            argv += [option, text]
    return argv[:1] + positional + argv[1:]


def run(argv, lang):
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stderr(err):
        try:
            code = cli.main([*argv, "--lang", lang], stdout=out, ask=lambda prompt: (_ for _ in ()).throw(EOFError))
        except SystemExit as exit_:
            code = exit_.code if isinstance(exit_.code, int) else 1
    error = ""
    if code:
        marker = i18n.error_marker()
        for line in err.getvalue().splitlines():
            for m in (marker, ": error: "):
                if m in line:
                    error = line.split(m, 1)[-1]
                    break
            if error:
                break
        error = error or err.getvalue().strip()
    return code, out.getvalue(), error


rng = random.Random(20261103)


def length_text(mm, unit):
    """Write ``mm`` in a random way that parses back to it in ``unit``."""
    style = rng.random()
    if style < 0.2:
        return f"{mm}mm"
    if style < 0.35 and mm % 10 == 0:
        return f"{mm // 10}cm"
    if style < 0.5 and mm % 100 == 0:
        return f"{mm / 1000:g}m".replace(".", rng.choice([".", ","]))
    div = {"mm": 1, "cm": 10, "m": 1000}[unit]
    if mm % div == 0:
        return str(mm // div)
    return f"{mm}mm"


def price_text():
    if rng.random() < 0.5:
        return f"{rng.randint(150, 2500) / 100:.2f}".replace(".", rng.choice([".", ","]))
    return f"{rng.randint(80, 600) / 100:.2f}/m"


LABELS = ["", "", "stud", "nogging", "top plate", "rafter", "ä label", "b"]


def cut_case():
    unit = rng.choice(["cm", "cm", "mm", "m"])
    lines = [f"unit {unit}"] if rng.random() < 0.7 else []
    if rng.random() < 0.5:
        lines.append(f"kerf {rng.choice([0, 2, 3, 4])}mm")
    if rng.random() < 0.3:
        lines.append(f"trim {rng.choice([5, 10, 20])}mm")
    profiles = rng.choice([1, 1, 1, 2, 3])
    priced_all = rng.random() < 0.4
    for p in range(profiles):
        name = rng.choice(["48x98", "22x100", "28x120", "beam", "45x45", ""]) if profiles > 1 or rng.random() < 0.6 else ""
        if name or p:
            lines.append(f"profile {name or 'x' + str(p)}")
        stocks = rng.sample([2400, 2700, 3000, 3600, 4200, 4800, 5100, 5400, 6000], rng.randint(1, 3))
        for s in stocks:
            price = f" @ {price_text()}" if priced_all else ""
            lines.append(f"stock {length_text(s, unit if unit != 'm' else 'cm').replace(' ', '')}{price}")
        for _ in range(rng.randint(1, 5)):
            length = rng.randint(20, 300) * 10 if rng.random() < 0.8 else rng.randint(150, 3000)
            count = rng.randint(1, 8)
            label = rng.choice(LABELS)
            spec = f"{count} x {length}mm" if rng.random() < 0.5 else f"{count}x{length}mm"
            lines.append(f"piece {spec}{' ' + label if label else ''}")
    values = {"job": "\n".join(lines) + "\n"}
    if rng.random() < 0.2:
        values["unit"] = rng.choice(["mm", "cm", "m"])
    return values


def frame_case():
    length = rng.randint(120, 900) * 10
    height = rng.choice([2400, 2500, 2600, 2700, 3000])
    values = {"length": length_text(length, "cm"), "height": length_text(height, "cm")}
    if rng.random() < 0.3:
        values["spacing"] = str(rng.choice([400, 600]))
    if rng.random() < 0.5:
        values["stock"] = " ".join(rng.sample(["3m", "3,6m", "4,2m", "4,8m@2.95/m", "5,4m"], 2)).replace("@2.95/m", "")
    if rng.random() < 0.3:
        values["top-plates"] = "2"
    if rng.random() < 0.6:
        values["header-depth"] = str(rng.choice([148, 198, 223]))
        openings = []
        x = 300
        for _ in range(rng.randint(1, 2)):
            w = rng.choice([600, 900, 1200])
            if x + w + 400 > length:
                break
            door = rng.random() < 0.4
            openings.append(f"x={x / 10:g},w={w / 10:g},h={rng.choice([1200, 2100]) / 10:g},sill={0 if door else 90}")
            x += w + 600
        if openings:
            values["opening"] = " ".join(openings)
        if rng.random() < 0.5:
            values["header-stock"] = "3m"
    if rng.random() < 0.2:
        values["kerf"] = "3"
    return values


def deck_case():
    values = {
        "length": length_text(rng.randint(150, 900) * 10, "cm"),
        "width": length_text(rng.randint(100, 500) * 10, "cm"),
    }
    if rng.random() < 0.4:
        values["board-width"] = str(rng.choice([95, 120, 145]))
    if rng.random() < 0.4:
        values["joist-spacing"] = str(rng.choice([300, 400, 600]))
    if rng.random() < 0.6:
        values["stock"] = rng.choice(["4,2m", "4,2m 4,8m", "3,6m@1.85/m 4,8m@1.85/m", "6m"])
    if rng.random() < 0.4:
        values["joist-stock"] = rng.choice(["3m", "4,8m", "6m"])
    return values


def clad_case():
    values = {
        "width": length_text(rng.randint(100, 1000) * 10, "cm"),
        "height": length_text(rng.randint(200, 600) * 10, "cm"),
        "board-width": str(rng.choice([95, 120, 125, 145, 170])),
    }
    if rng.random() < 0.5:
        values["overlap"] = str(rng.choice([0, 20, 25]))
    if rng.random() < 0.4:
        values["horizontal"] = True
    if rng.random() < 0.6:
        values["stock"] = rng.choice(["4,8m 5,4m", "4,2m", "3m@4.20", "6m"])
    if rng.random() < 0.2:
        values["profile"] = "22x125"
    return values


def span_case():
    sections = rng.sample(["48x148", "48x173", "48x198", "48x223", "42x98", "66x225", "45x95", "48x123"], rng.randint(1, 3))
    values = {
        "positional": " ".join(sections),
        "dead": rng.choice(["0.3", "0,5", "0.8", "1.2"]),
        "spacing": rng.choice(["", "400", "400 600", "300 600 900"]),
    }
    if rng.random() < 0.4:
        values["class"] = rng.choice(["C14", "C18", "C24", "C30"])
    if rng.random() < 0.3:
        values["use"] = "beam"
        values["live"] = rng.choice(["1.5", "2.5", "3"])
    elif rng.random() < 0.3:
        values["live"] = "1.5"
    if rng.random() < 0.3:
        values["annex"] = "EN"
    if rng.random() < 0.2:
        values["service-class"] = rng.choice(["2", "3"])
    if rng.random() < 0.2:
        values["duration"] = rng.choice(["long", "short", "instantaneous"])
    if rng.random() < 0.2:
        values["load-sharing"] = True
    if rng.random() < 0.15:
        values["reliability-class"] = rng.choice(["RC1", "RC3"])
    if rng.random() < 0.15:
        values["deck-ei"] = rng.choice(["5000", "12000", "1e7"])
        if rng.random() < 0.5:
            values["floor-width"] = "360"
    if rng.random() < 0.1:
        values["room-factor"] = "1.3"
    if rng.random() < 0.1:
        values["inst-limit"] = "0"
    return values


ERROR_CASES = [
    ("cut", {"job": "stock 3m\npiece 4m\n"}),
    ("cut", {"job": "stok 3m\n"}),
    ("cut", {"job": "stock 3m\npiece 2x\n"}),
    ("cut", {"job": "profile a\nstock 3m@1\nstock 4m\npiece 1m\n"}),
    ("cut", {"job": "trim 2m\nstock 3m\npiece 1m\n"}),
    ("cut", {"job": "stock 3m\npiece 0x1m\n"}),
    ("cut", {"job": "stock 3m @ 0\npiece 1m\n"}),
    ("cut", {"job": "unit ft\n"}),
    ("cut", {"job": "profile a\npiece 1m\n"}),
    ("cut", {"job": "# nothing\n"}),
    ("cut", {"job": "stock 3m\npiece 2,9m\ntrim 10\n"}),
    ("frame", {"length": "360", "height": "250", "opening": "x=100,w=90,h=120,sill=90"}),
    ("frame", {"length": "360", "height": "250", "header-depth": "198", "opening": "x=2,w=90,h=120,sill=90"}),
    ("frame", {"length": "360", "height": "250", "header-depth": "198", "opening": "x=100,w=90"}),
    ("frame", {"length": "360", "height": "250", "header-depth": "198", "opening": "x=100,w=90,h=120,sil=90"}),
    ("frame", {"length": "360", "height": "9"}),
    ("frame", {"length": "360", "height": "250", "screws": "x", "top-plates": "two"}),
    ("frame", {"length": "1200", "height": "250", "stock": "30"}),
    ("deck", {"length": "abc", "width": "300"}),
    ("deck", {"length": "300", "width": "300", "screws": "1.5"}),
    ("clad", {"width": "300", "height": "300", "board-width": "100", "overlap": "100"}),
    ("span", {"positional": "48x", "dead": "0.5"}),
    ("span", {"positional": "48x198", "dead": "abc"}),
    ("span", {"positional": "48x198", "dead": "0.5", "use": "beam"}),
    ("span", {"positional": "48x198", "dead": "-1"}),
    ("span", {"positional": "48x198", "dead": "0.5", "room-factor": "0.5"}),
]


def main():
    cases = []
    generators = [("cut", cut_case)] * 6 + [("frame", frame_case), ("deck", deck_case), ("clad", clad_case), ("span", span_case)] * 2
    inputs = [rng.choice(generators) for _ in range(400)]
    inputs = [(command, make()) for command, make in inputs] + ERROR_CASES
    # A job too large for the exact search, to exercise the heuristic.
    big = "stock 4,8m\nstock 6m\n" + "".join(f"piece {rng.randint(1, 9)} x {rng.randint(30, 250) * 10}mm\n" for _ in range(40))
    inputs.append(("cut", {"job": big}))
    inputs.append(("cut", {"job": "stock 4,8m @ 14.16\nstock 6m@2.80/m\n" + big.split("\n", 2)[2]}))
    with tempfile.TemporaryDirectory() as tmp:
        for index, (command, values) in enumerate(inputs):
            lang = "fi" if index % 3 == 2 else "en"
            if command == "cut":
                path = os.path.join(tmp, "job.txt")
                with open(path, "w", encoding="utf-8") as handle:
                    handle.write(values["job"])
                argv = ["-f", path] + (["-u", values["unit"]] if values.get("unit") else [])
            else:
                argv = build_argv(command, values)
                if command == "span":
                    argv.append("--json")
            code, out, error = run(argv, lang)
            case = {"command": command, "values": values, "lang": lang, "code": code}
            if code:
                case["error"] = error
            elif command == "span":
                data = json.loads(out)
                case["span"] = {
                    "assumptions": data["assumptions"],
                    "results": [
                        {"section": r["section"], "spacing": r["spacing"], "max_span": r["max_span"],
                         "governing": r["governing"], "limits": r["limits"]}
                        for r in data["results"]
                    ],
                }
            else:
                case["text"] = out
                if command != "cut":
                    _, job_text, _ = run([*argv, "--job"], lang)
                    case["job"] = job_text
            cases.append(case)
    os.makedirs("tests/fixtures", exist_ok=True)
    with open("tests/fixtures/python.json", "w", encoding="utf-8") as handle:
        json.dump(cases, handle, ensure_ascii=False, indent=1)
    print(f"{len(cases)} cases, {sum(1 for c in cases if c['code'])} errors")


main()
