#!/usr/bin/env python3
import os
import re

base_dir = "public/live-site"
html_files = []
for root, dirs, files in os.walk(base_dir):
    for f in files:
        if f.endswith(".html"):
            html_files.append(os.path.join(root, f))

print(f"Total HTML files: {len(html_files)}")

broken_links = []
total_links = 0

for fp in html_files:
    with open(fp, "r", encoding="utf-8", errors="ignore") as f:
        c = f.read()

    links = re.findall(r'href=["\']([^"\'#?]+)["\']', c)
    for link in links:
        if link.startswith("http") or link.startswith("mailto:") or link.startswith("tel:") or link.startswith("javascript:") or link.startswith("data:"):
            continue
        total_links += 1

        rel_dir = os.path.dirname(fp)
        if link.startswith("/"):
            target = os.path.join(base_dir, link.lstrip("/"))
        else:
            target = os.path.normpath(os.path.join(rel_dir, link))

        # Check exact target or target.html or target/index.html
        if not os.path.exists(target):
            if os.path.exists(target + ".html"):
                resolved = target + ".html"
            elif os.path.exists(os.path.join(target, "index.html")):
                resolved = os.path.join(target, "index.html")
            else:
                broken_links.append((fp, link, target))

print(f"Total internal links audited: {total_links}")
print(f"Broken links found: {len(broken_links)}")
for src, link, target in broken_links:
    print(f"  FAILED: in {src}: href='{link}' -> {target}")
