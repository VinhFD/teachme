import sys
import zipfile
import re
import html

path = sys.argv[1]
with zipfile.ZipFile(path) as z:
    xml = z.read("word/document.xml").decode("utf-8")
xml = xml.replace("</w:p>", "\n")
text = re.sub(r"<[^>]+>", "", xml)
text = html.unescape(text)
text = re.sub(r"\n+", "\n", text).strip()
print(text)
