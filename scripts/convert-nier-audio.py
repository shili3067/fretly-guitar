"""Decode tablature stems and chord marks from imported Nier SVG systems."""
import json
import re
import sys
from pathlib import Path
from xml.etree import ElementTree as ET

SVG = "{http://www.w3.org/2000/svg}"
OPEN = [64, 59, 55, 50, 45, 40]


def numbers(node):
    return list(map(float, re.findall(r"-?\d+(?:\.\d+)?", node.get("d", ""))))


def shape(group):
    grid = [e for e in group.findall(SVG + "rect") if float(e.get("height")) > 20]
    left, top = float(grid[0].get("x")), float(grid[0].get("y"))
    gap = float(grid[1].get("x")) - left
    frets = [0] * 6
    for node in group.iter(SVG + "text"):
        if node.text == "×":
            frets[5 - round((float(node.get("x")) - left) / gap)] = None
    for node in group.findall(SVG + "path"):
        x, y, *_ = numbers(node)
        frets[5 - round((x + 2.2727 - left) / gap)] = int((y - top) / (gap * 7 / 6)) + 1
    return frets


def decode(root, top):
    stems, beams, dots, marks, chords, flags = [], [], [], [], [], []
    for node in root:
        d, v = node.get("d", ""), numbers(node)
        if len(v) == 4 and d.startswith("M") and v[0] == v[2] and abs(v[1] - top - 69.09) < .1:
            stems.append(v[0])
        if len(v) == 8 and d.endswith("Z") and v[1] == v[3] and abs(v[1] - v[5] - .909) < .01 and top + 58 < v[1] < top + 70:
            beams.append((v[0], round(v[1], 2), v[2]))
        if len(v) == 8 and "C" in d and abs(v[1] - top - 69.09) < .1:
            flags.append(v[0])
        group = node.get("class", "")
        if group.startswith("chord-"):
            chords.append((float(node.find(SVG + "text").get("x")) - 7.5, shape(node)))
        if not re.fullmatch(r"b\d+", group):
            continue
        for child in node.findall(SVG + "path"):
            path, a = child.get("d"), numbers(child)
            if "A1 1" in path and abs(a[1] - top - 64.55) < .1:
                dots.append(a[0])
            elif len(a) == 8 and path.count("M") == 2:
                string = round(((a[1] + a[3]) / 2 - top) / 10)
                if 0 <= string < 6:
                    marks.append(((a[0] + a[2]) / 2, string, None))
            elif len(a) == 4 and path.count("L") == 1 and a[0] == a[2] and abs(a[1] - a[3]) >= 6:
                for string in range(6):
                    if min(a[1], a[3]) <= top + string * 10 <= max(a[1], a[3]):
                        marks.append((a[0], string, None))
    for node in root.iter(SVG + "text"):
        x, y = float(node.get("x")), float(node.get("y"))
        string = round((y - top) / 10)
        if (node.text or "").isdigit() and 0 <= string < 6 and abs(y - top - string * 10) < .1:
            marks.append((x, string, int(node.text)))
    result = []
    for x in sorted(stems):
        levels = {y for left, y, right in beams if left - .01 <= x <= right + .01}
        duration = 2 ** -max(len(levels), flags.count(x)) * (1.5 if any(0 < dot - x < 4 for dot in dots) else 1)
        frets = next((f for change, f in reversed(chords) if change <= x + .1), [None] * 6)
        played = {}
        for mark, string, explicit in marks:
            if -.1 <= x - mark <= 3.5:
                fret = frets[string] if explicit is None else explicit
                if fret is not None:
                    played[string] = fret
        if not played:
            raise ValueError(f"No playable frets for stem at x={x:.2f}")
        result.append((x, duration, [OPEN[string] + fret for string, fret in sorted(played.items(), reverse=True)]))
    return result


def convert(directory, meter=4):
    raw = (directory / "bars.js").read_text()
    bars = json.loads(raw.removeprefix("export const bars = ").strip().removesuffix(";"))
    systems, result = {}, []
    for index, (name, left, right, *_) in enumerate(bars):
        if name not in systems:
            root = ET.parse(directory / name).getroot()
            top = next(float(e.get("y")) for e in root.findall(SVG + "rect") if 48 < float(e.get("height")) < 54)
            try:
                systems[name] = decode(root, top)
            except ValueError as error:
                raise ValueError(f"{name}: {error}") from error
        notes = [(x, duration, pitches) for x, duration, pitches in systems[name] if left <= x < right]
        span = sum(duration for _, duration, _ in notes)
        if not 0 < span <= meter:
            raise ValueError(f"Unexpected duration in measure {index + 1}: {span}")
        at = index * meter + (meter - span if index == 0 else 0)
        for x, duration, pitches in notes:
            result.append({"at": at, "duration": duration, "notes": pitches, "x": round(x, 2)})
            at += duration
    return result


if __name__ == "__main__":
    directory = Path(sys.argv[1])
    events = convert(directory, int(sys.argv[2]) if len(sys.argv) > 2 else 4)
    output = ",\n".join("  " + json.dumps(event, separators=(",", ":")) for event in events)
    (directory / "events.js").write_text("export const events = [\n" + output + "\n];\n")
    print(f"Converted {len(events)} note groups")
