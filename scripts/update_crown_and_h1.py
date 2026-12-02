#!/usr/bin/env python3
"""
Change the Billionaire Watch crown and main h1 heading to #FFA500 across all HTML pages.
Specifically:
1. .logo i, .logo .fa-crown, .crown-animation -> color: #FFA500 !important
2. h1, .page-header h1, .game-hero h1, [data-theme="light"] h1 -> color: #FFA500 !important
3. Ensure in [data-theme="light"], h1 is #FFA500, not #1a1a2e.
"""

import os
import re

base_dir = "public/live-site"

CROWN_AND_H1_CSS = """
        /* ===== CROWN AND MAIN H1 HIGHLIGHT (#FFA500) ===== */
        h1, .page-header h1, .game-hero h1, [data-theme="light"] h1, [data-theme="light"] .page-header h1, [data-theme="light"] .game-hero h1 {
            color: #FFA500 !important;
        }
        .logo i, .logo .fa-crown, .crown-animation, [data-theme="light"] .logo i, [data-theme="light"] .logo .fa-crown {
            color: #FFA500 !important;
        }
"""

def update_file(p):
    with open(p, "r", encoding="utf-8") as f:
        content = f.read()

    orig = content

    # 1. In [data-theme="light"] remove h1 from the dark text group so it doesn't override #FFA500
    content = content.replace('[data-theme="light"] h1,\n        [data-theme="light"] h2,', '[data-theme="light"] h2,')
    content = content.replace('[data-theme="light"] h1,\r\n        [data-theme="light"] h2,', '[data-theme="light"] h2,')
    content = content.replace('[data-theme="light"] h1, [data-theme="light"] h2', '[data-theme="light"] h2')
    
    # 2. In .logo i definition
    content = re.sub(r'(\.logo\s+i\s*\{[^}]*?)(\})', r'\1    color: #FFA500 !important;\n        \2', content)

    # 3. Add CROWN_AND_H1_CSS before </style>
    if "/* ===== CROWN AND MAIN H1 HIGHLIGHT (#FFA500) ===== */" not in content and "</style>" in content:
        content = content.replace("</style>", CROWN_AND_H1_CSS + "\n    </style>", 1)

    if content != orig:
        with open(p, "w", encoding="utf-8") as f:
            f.write(content)
        return True
    return False

updated_count = 0
for root, dirs, files in os.walk(base_dir):
    for f in files:
        if f.endswith(".html"):
            p = os.path.join(root, f)
            if update_file(p):
                updated_count += 1
                print(f"Updated crown and h1 color in: {p}")

print(f"\nCompleted! Updated crown & h1 to #FFA500 in {updated_count} files.")
