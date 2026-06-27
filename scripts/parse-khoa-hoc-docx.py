#!/usr/bin/env python3
"""Parse Khóa học.docx into JSON for prisma seed."""
import json
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCX = next(ROOT.glob("Kho*.docx"))
OUT = ROOT / "prisma" / "data" / "khoa-hoc-courses.json"
W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"


def extract_lines() -> list[str]:
    lines: list[str] = []
    with zipfile.ZipFile(DOCX) as z:
        root = ET.fromstring(z.read("word/document.xml"))

    for p in root.iter(W + "p"):
        texts = []
        for t in p.iter(W + "t"):
            if t.text:
                texts.append(t.text)
            if t.tail:
                texts.append(t.tail)
        if texts:
            lines.append("".join(texts))

    for tbl in root.iter(W + "tbl"):
        for row in tbl.iter(W + "tr"):
            cells = []
            for cell in row.iter(W + "tc"):
                cell_text = []
                for t in cell.iter(W + "t"):
                    if t.text:
                        cell_text.append(t.text)
                cells.append("".join(cell_text).strip())
            if any(cells):
                lines.append(" | ".join(cells))

    return lines


def parse_courses(lines: list[str]) -> list[dict]:
    courses: list[dict] = []
    current: dict | None = None
    i = 0
    header_re = re.compile(r"^Khoá học:\s*(.+?)\s*\((\d+)\s*buổi\)", re.I)

    def flush():
        nonlocal current
        if current and current.get("sessions"):
            courses.append(current)
        current = None

    while i < len(lines):
        line = lines[i].strip()
        m = header_re.match(line)
        if m:
            flush()
            title = m.group(1).strip()
            session_count = int(m.group(2))
            current = {
                "title": title,
                "sessionCount": session_count,
                "sessions": [],
            }
            i += 1
            continue

        if current and line.isdigit():
            stt = int(line)
            if 1 <= stt <= current["sessionCount"] and i + 3 < len(lines):
                session_title = lines[i + 1].strip()
                content = lines[i + 2].strip()
                vocab = lines[i + 3].strip()
                if session_title and content and vocab and not header_re.match(session_title):
                    current["sessions"].append(
                        {
                            "buoi": stt,
                            "tieuDe": session_title,
                            "noiDung": content,
                            "tuVung": vocab,
                        }
                    )
                    i += 4
                    continue

        i += 1

    flush()
    return courses


def main():
    lines = extract_lines()
    courses = parse_courses(lines)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(courses, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Parsed {len(courses)} courses -> {OUT}")
    for c in courses:
        print(f"  - {c['title']}: {len(c['sessions'])} sessions")


if __name__ == "__main__":
    main()
