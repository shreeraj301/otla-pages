#!/usr/bin/env python3
"""Lightweight checks for this static site.

links: local files referenced by the html, css and site js, plus sitemap routes.
secrets: no .env or key file is in git history, and tracked text has no obvious
credential shapes. gitleaks in CI covers the broader rule set.
"""

import posixpath
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HOST = "https://otlapages.com"
SKIP_PREFIXES = ("tools/", ".git/", ".github/", "worker/", "node_modules/", ".wrangler/")

ATTR_URL = re.compile(
    r"""\b(?:href|src|poster)\s*=\s*(["'])(.*?)\1""",
    re.I,
)
SRCSET = re.compile(r"""\bsrcset\s*=\s*(["'])(.*?)\1""", re.I)
STYLE_ATTR = re.compile(r"""\bstyle\s*=\s*(["'])(.*?)\1""", re.I)
CSS_URL = re.compile(r"""url\(\s*(['"]?)([^'")]+)\1\s*\)""")
QUOTED_FILE = re.compile(
    r"""(?P<q>["'`])(?P<body>[^"'`\s]+?\.(?:html|css|js|svg|webp|png|jpe?g|gif|mp3|pdf|woff2|ttf|xml|txt))(?:\?[^"'`\s]*)?(?P=q)"""
)
SITEMAP_LOC = re.compile(r"<loc>\s*([^<]+?)\s*</loc>")

# Built by joining pieces so this file does not itself contain a credential.
SECRET_PATTERNS = [
    (
        "private key block",
        re.compile(
            "-----BEGIN " + "(?:RSA |OPENSSH |EC |DSA |PGP )?PRIVATE KEY-----"
        ),
    ),
    ("aws access key id", re.compile(r"\bAK" + r"IA[0-9A-Z]{16}\b")),
    ("github token", re.compile(r"\bgh" + r"[pousr]_[A-Za-z0-9]{20,}\b")),
    ("slack token", re.compile(r"\bxox" + r"[baprs]-[A-Za-z0-9-]{10,}")),
    ("stripe secret key", re.compile(r"\bsk_" + r"live_[0-9A-Za-z]{10,}")),
    ("google api key", re.compile(r"\bAI" + r"za[0-9A-Za-z\-_]{35}\b")),
]

BAD_PATH = re.compile(
    r"(^|/)\.env($|\.)"
    r"|(^|/)id_(rsa|dsa|ecdsa|ed25519)($|\.)"
    r"|\.(pem|p12|pfx)$"
    r"|(^|/)(credentials\.json|secrets\.json)$"
    r"|(^|/)service-account.*\.json$",
    re.I,
)

TEXT_EXT = {
    ".css",
    ".gs",
    ".html",
    ".js",
    ".json",
    ".md",
    ".py",
    ".svg",
    ".toml",
    ".txt",
    ".xml",
    ".yaml",
    ".yml",
}
TEXT_NAMES = {".gitignore", ".vercelignore", ".gitattributes"}


def site_rel(path):
    rel = path.relative_to(ROOT).as_posix()
    if rel.startswith(SKIP_PREFIXES):
        return None
    return rel


def read(rel):
    return (ROOT / rel).read_text(encoding="utf-8")


def resolves(path):
    """True when a site path points at a file in the repo."""
    if path.startswith("/_vercel/"):
        return True
    rel = path.lstrip("/")
    if path == "/":
        return (ROOT / "index.html").is_file()
    if rel == "poetry":
        return (ROOT / "index.html").is_file()
    name = posixpath.basename(path)
    if "." in name:
        return (ROOT / rel).is_file()
    spread = re.fullmatch(r"poetry/([a-z0-9-]+)/\d{1,3}", rel)
    candidates = [rel + ".html", "pages/" + rel + ".html"]
    if spread:
        candidates.append("pages/poetry/" + spread.group(1) + ".html")
    return any((ROOT / c).is_file() for c in candidates)


def consider(raw, where, errors, seen):
    raw = (raw or "").strip()
    if not raw or raw.startswith(("#", "data:", "mailto:", "tel:", "javascript:", "blob:")):
        return
    if any(ch in raw for ch in "${}()"):
        return
    if raw.startswith("//"):
        return
    key = (where, raw)
    if key in seen:
        return
    seen.add(key)
    if raw.startswith(HOST):
        path = raw[len(HOST):] or "/"
    elif "://" in raw:
        return
    else:
        path = raw
    path = path.split("#", 1)[0].split("?", 1)[0]
    if not path:
        return
    if not path.startswith("/"):
        path = "/" + path
    path = posixpath.normpath(path)
    if path.startswith("/_vercel/"):
        return
    if not resolves(path):
        errors.append(f"{where}: missing local target {raw}")


def srcset_urls(value):
    urls = []
    for part in value.split(","):
        part = part.strip()
        if part:
            urls.append(part.split()[0])
    return urls


def check_html(rel, errors, seen):
    text = read(rel)
    stripped = text.lstrip().lower()
    if not stripped.startswith("<!doctype html>"):
        errors.append(f"{rel}: missing doctype")
    low = text.lower()
    if "<html" not in low or "</html>" not in low:
        errors.append(f"{rel}: missing html element")
    if "<head" not in low or "<body" not in low:
        errors.append(f"{rel}: missing head or body")
    titles = re.findall(r"<title>(.*?)</title>", text, re.I | re.S)
    if len(titles) != 1 or not titles[0].strip():
        errors.append(f"{rel}: expected one non-empty title")
    if not re.search(r"charset\s*=\s*[\"']?utf-8", text, re.I):
        errors.append(f"{rel}: missing utf-8 charset")
    for match in ATTR_URL.finditer(text):
        consider(match.group(2), rel, errors, seen)
    for match in SRCSET.finditer(text):
        for url in srcset_urls(match.group(2)):
            consider(url, rel, errors, seen)
    for match in STYLE_ATTR.finditer(text):
        for url in CSS_URL.finditer(match.group(2)):
            consider(url.group(2), rel, errors, seen)


def check_css_js(rel, errors, seen):
    text = read(rel)
    for match in QUOTED_FILE.finditer(text):
        consider(match.group("body"), rel, errors, seen)
    if rel.endswith(".css"):
        for match in CSS_URL.finditer(text):
            consider(match.group(2), rel, errors, seen)


def expect_file(rel, errors):
    if not (ROOT / rel).is_file():
        errors.append(f"missing built asset {rel}")


def check_books_and_sound(errors):
    realbook = read("js/realbook.js")
    books = re.findall(r"key:'([a-z0-9]+)',n:(\d+)", realbook)
    if len(books) < 1:
        errors.append("js/realbook.js: could not read book keys")
        return
    for key, count in books:
        last = (int(count) - 2) // 8
        for index in range(last + 1):
            expect_file(f"books/{key}-{index:02d}.webp", errors)
        expect_file(f"books/{key}-front.webp", errors)
        expect_file(f"books/{key}-back.webp", errors)
        expect_file(f"books/spine-{key}.webp", errors)
    for tex in re.findall(r"tex:'(f\d+)'", realbook):
        expect_file(f"books/spine-{tex}.webp", errors)
    core = read("js/core.js")
    match = re.search(
        r"sfxLoad\('([^']+)'\);\[([^\]]+)\]\.forEach\(sfxLoad\)",
        core,
    )
    if not match:
        errors.append("js/core.js: could not read sound effect names")
        return
    names = [match.group(1)] + re.findall(r"'([^']+)'", match.group(2))
    for name in names:
        expect_file(f"sound/{name}.mp3", errors)


def check_sitemap(errors, seen):
    text = read("sitemap.xml")
    locs = SITEMAP_LOC.findall(text)
    if not locs:
        errors.append("sitemap.xml: no urls")
        return
    for loc in locs:
        if not (loc == HOST or loc.startswith(HOST + "/")):
            errors.append(f"sitemap.xml: url is outside the live site: {loc}")
            continue
        consider(loc, "sitemap.xml", errors, seen)


def check_links():
    errors = []
    seen = set()
    html_count = 0
    for path in sorted(ROOT.rglob("*.html")):
        rel = site_rel(path)
        if rel is None:
            continue
        html_count += 1
        check_html(rel, errors, seen)
    if html_count == 0:
        errors.append("no html files found")
    for suffix in (".css", ".js"):
        for path in sorted(ROOT.rglob("*" + suffix)):
            rel = site_rel(path)
            if rel is None:
                continue
            check_css_js(rel, errors, seen)
    check_books_and_sound(errors)
    check_sitemap(errors, seen)
    if not errors:
        print(f"links ok: {html_count} html pages, {len(seen)} local references")
    return errors


def git_paths():
    log = subprocess.check_output(
        ["git", "log", "--all", "--pretty=format:", "--name-only"],
        cwd=ROOT,
        text=True,
    )
    tracked = subprocess.check_output(["git", "ls-files"], cwd=ROOT, text=True)
    paths = set()
    for blob in (log, tracked):
        for line in blob.splitlines():
            line = line.strip()
            if line:
                paths.add(line)
    return paths


def allowed_name(path):
    return posixpath.basename(path).lower() == ".env.example"


def check_secret_paths(errors):
    for path in sorted(git_paths()):
        if allowed_name(path):
            continue
        if BAD_PATH.search(path):
            errors.append(f"tracked secret-shaped path: {path}")


def check_secret_text(errors):
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file():
            continue
        rel = path.relative_to(ROOT).as_posix()
        if rel.startswith(".git/"):
            continue
        if path.name not in TEXT_NAMES and path.suffix.lower() not in TEXT_EXT:
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        for line_no, line in enumerate(text.splitlines(), 1):
            for label, pattern in SECRET_PATTERNS:
                if pattern.search(line):
                    errors.append(f"{rel}:{line_no}: looks like a {label}")


def check_secrets():
    errors = []
    check_secret_paths(errors)
    check_secret_text(errors)
    if not errors:
        print("secrets ok: no .env, key file, or obvious credential in the tree or history")
    return errors


def main():
    if len(sys.argv) != 2 or sys.argv[1] not in {"links", "secrets"}:
        print("usage: check_static.py links|secrets", file=sys.stderr)
        return 2
    errors = check_links() if sys.argv[1] == "links" else check_secrets()
    if errors:
        print(f"{len(errors)} problem(s):", file=sys.stderr)
        for item in errors:
            print(f"- {item}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
