#!/usr/bin/env python3
"""
Replace all instances of brown (#92400e, #b45309) in light theme with #FFA500
across all files in public/live-site.
"""

import os

base_dir = "public/live-site"
count = 0
files_changed = 0

for root, dirs, files in os.walk(base_dir):
    for f in files:
        if f.endswith((".html", ".css", ".js")):
            p = os.path.join(root, f)
            with open(p, "r", encoding="utf-8") as fp:
                content = fp.read()
            
            orig = content
            # Replace brown shades with #FFA500
            content = content.replace("#92400e", "#FFA500")
            content = content.replace("#b45309", "#FFA500")
            content = content.replace("#92400E", "#FFA500")
            content = content.replace("#B45309", "#FFA500")
            
            if content != orig:
                with open(p, "w", encoding="utf-8") as fp:
                    fp.write(content)
                files_changed += 1
                c = orig.count("#92400e") + orig.count("#b45309")
                count += c
                print(f"Updated {p}: replaced {c} instances")

print(f"\nDone! Replaced {count} instances across {files_changed} files.")
