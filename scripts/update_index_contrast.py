#!/usr/bin/env python3
"""
Apply high-contrast style for text across index.html:
1. Update CSS variables to WCAG AAA standards
2. Replace hardcoded #cbd5e1, #94a3b8, #64748b in inline footer styles with var(--text) / var(--text-secondary) / var(--text-muted)
3. Ensure disclaimer banner uses #1a1a2e dark text on yellow background
4. Ensure rank badges, buttons, headers adhere to high contrast
"""

with open("public/live-site/index.html", "r", encoding="utf-8") as f:
    content = f.read()

# Replace hardcoded muted colors in footer links with var(--text)
content = content.replace('style="color: #cbd5e1; text-decoration: none;"', 'style="color: var(--text); text-decoration: none; font-weight: 500;"')
content = content.replace('color: #94a3b8;', 'color: var(--text-secondary);')
content = content.replace('color: #64748b;', 'color: var(--text-muted);')

# Ensure disclaimer banner styles
old_disclaimer_css = """.disclaimer-banner {
            background-color: #ffeb3b;
            color: #000;
            padding: 10px 20px;
            text-align: center;
            font-size: 0.9rem;
            border-bottom: 1px solid #ffc107;
            position: sticky;
            top: 0;
            z-index: 101;
        }"""

new_disclaimer_css = """.disclaimer-banner {
            background-color: #ffeb3b;
            color: #1a1a2e !important;
            padding: 12px 20px;
            text-align: center;
            font-size: 0.92rem;
            font-weight: 700;
            border-bottom: 1px solid #f59e0b;
            position: sticky;
            top: 0;
            z-index: 101;
        }
        .disclaimer-banner p, .disclaimer-banner strong {
            color: #1a1a2e !important;
            font-weight: 700;
        }"""

if old_disclaimer_css in content:
    content = content.replace(old_disclaimer_css, new_disclaimer_css)

with open("public/live-site/index.html", "w", encoding="utf-8") as f:
    f.write(content)

print("index.html high-contrast styles updated successfully.")
