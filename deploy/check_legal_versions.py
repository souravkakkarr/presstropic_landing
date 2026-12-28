#!/usr/bin/env python3
"""Check that the legal version dates on the site agree with each other.

Run from the repository root:  python3 deploy/check_legal_versions.py
It fails (exit code 1) when any of these disagree:
  1. a legal page's visible "Last updated" date and its <time datetime>,
  2. that date and the page's <meta name="legal-version">,
  3. the enquiry forms' hidden consent_version and the later of the two legal dates.
The inquiry service on the server reads the same <meta name="legal-version"> tags,
so the date it records always matches what the visitor could read.
"""
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LEGAL = ["docs/legal/terms/index.html", "docs/legal/privacy/index.html"]
FORMS = ["index.html", "erp/index.html", "shopfloor/index.html", "crm/index.html", "contact/index.html"]

errors = []
dates = []
for rel in LEGAL:
    html = (ROOT / rel).read_text(encoding="utf-8")
    meta = re.search(r'<meta name="legal-version" content="(\d{4}-\d{2}-\d{2})">', html)
    shown = re.search(r'Last updated: <time datetime="(\d{4}-\d{2}-\d{2})">([^<]+)</time>', html)
    if not meta or not shown:
        errors.append(f"{rel}: legal-version meta tag or 'Last updated' <time> is missing")
        continue
    try:
        human = datetime.strptime(shown.group(2).strip(), "%d %B %Y").strftime("%Y-%m-%d")
    except ValueError:
        errors.append(f"{rel}: cannot read the date '{shown.group(2)}' (write it like 15 December 2026)")
        continue
    if not (meta.group(1) == shown.group(1) == human):
        errors.append(f"{rel}: dates disagree (meta {meta.group(1)}, datetime {shown.group(1)}, text {human})")
    dates.append(meta.group(1))

if dates:
    latest = max(dates)
    for rel in FORMS:
        html = (ROOT / rel).read_text(encoding="utf-8")
        found = re.findall(r'name="consent_version" value="([^"]*)"', html)
        if found != [latest]:
            errors.append(f"{rel}: consent_version is {found or 'missing'}, expected [{latest!r}]")

if errors:
    print("Legal version check FAILED:")
    for e in errors:
        print("  -", e)
    sys.exit(1)
print(f"Legal version check OK: terms/privacy latest {max(dates)}, all five forms match.")
