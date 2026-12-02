#!/usr/bin/env python3
"""
Enforce High-Contrast Readability Standards across all 30 HTML pages in Billionaire Watch:
1. For dark backgrounds: text is pure white (#ffffff) or bright readable gold (#f9c74f) / green (#4ade80).
2. For light backgrounds: text is pure dark (#1a1a2e).
3. Audit and align CSS variables across all pages.
4. Update chart axis and label colors to high-contrast values (#ffffff in dark mode, #1a1a2e in light mode).
"""

import os
import re

BASE_DIR = "public/live-site"

HIGH_CONTRAST_ROOT = """:root {
            --primary: #1a1a2e;
            --secondary: #16213e;
            --accent: #f9c74f;
            --accent-text: #1a1a2e;
            --text: #ffffff;
            --text-secondary: #f1f5f9;
            --text-muted: #e2e8f0;
            --profit: #4ade80;
            --profit-text: #1a1a2e;
            --loss: #f87171;
            --loss-text: #ffffff;
            --neutral: #ffffff;
            --card-bg: #16213e;
            --header-bg: #1a1a2e;
            --body-bg: #0f0f1a;
            --border-color: rgba(255, 255, 255, 0.22);
            --shadow: rgba(0, 0, 0, 0.5);
            --border-radius: 10px;
            --transition: all 0.25s ease;
        }
        
        [data-theme="light"] {
            --primary: #ffffff;
            --secondary: #f1f5f9;
            --accent: #92400e;
            --accent-text: #ffffff;
            --text: #1a1a2e;
            --text-secondary: #1e293b;
            --text-muted: #334155;
            --profit: #15803d;
            --profit-text: #ffffff;
            --loss: #b91c1c;
            --loss-text: #ffffff;
            --neutral: #1a1a2e;
            --card-bg: #ffffff;
            --header-bg: #ffffff;
            --body-bg: #f8fafc;
            --border-color: #cbd5e1;
            --shadow: rgba(0, 0, 0, 0.08);
        }"""

HIGH_CONTRAST_RULES = """
        /* High-Contrast Readability Enforcement */
        body {
            background-color: var(--body-bg);
            color: var(--text);
            -webkit-font-smoothing: antialiased;
        }
        h1, h2, h3, h4 {
            color: var(--accent);
        }
        .page-header p, .article-meta, .stat-label {
            color: var(--text-secondary);
            font-weight: 500;
        }
        .primary-source, .timeline-year {
            color: var(--text-muted);
            font-weight: 600;
        }
        .billionaire-card h3 {
            color: var(--text);
            font-weight: 700;
        }
        .net-worth {
            color: var(--accent);
            font-weight: 800;
        }
        .rank-badge {
            background-color: var(--accent);
            color: #1a1a2e !important;
            font-weight: 800;
        }
        .disclaimer-banner {
            background-color: #ffeb3b !important;
            color: #1a1a2e !important;
            font-weight: 700;
        }
        .disclaimer-banner p, .disclaimer-banner strong {
            color: #1a1a2e !important;
            font-weight: 700;
        }
        .nav-link {
            color: var(--text);
            background-color: var(--secondary);
            border: 1px solid var(--border-color);
        }
        .nav-link:hover, .nav-link:focus, .nav-link.active {
            background-color: var(--accent);
            color: #1a1a2e !important;
            font-weight: 700;
        }
        .btn-primary {
            background-color: var(--secondary);
            color: var(--text);
            border: 2px solid var(--accent);
        }
        .btn-primary:hover, .btn-primary:focus {
            background-color: var(--accent);
            color: #1a1a2e !important;
        }
        .see-more-btn {
            background-color: var(--secondary);
            color: var(--text);
            border: 2px solid var(--accent);
        }
        .see-more-btn:hover, .see-more-btn:focus {
            background-color: var(--accent);
            color: #1a1a2e !important;
        }
        .breadcrumb-trail a {
            color: var(--accent);
            font-weight: 600;
        }
        .breadcrumb-trail span {
            color: var(--text);
        }
        footer {
            background-color: var(--header-bg);
            color: var(--text-secondary);
            border-top: 1px solid var(--border-color);
        }
        footer h4 {
            color: var(--accent);
        }
        footer a {
            color: var(--text);
        }
        footer a:hover {
            color: var(--accent);
        }
        footer p, footer .credit {
            color: var(--text-muted);
        }

        /* Light Theme High-Contrast Overrides (Dark #1a1a2e on Light) */
        [data-theme="light"] h1,
        [data-theme="light"] h2,
        [data-theme="light"] h3,
        [data-theme="light"] h4 {
            color: #1a1a2e;
        }
        [data-theme="light"] .logo {
            color: #1a1a2e;
        }
        [data-theme="light"] .net-worth {
            color: #92400e;
        }
        [data-theme="light"] .rank-badge {
            background-color: #1a1a2e;
            color: #ffffff !important;
        }
        [data-theme="light"] .nav-link {
            background-color: #f1f5f9;
            color: #1a1a2e;
            border-color: #cbd5e1;
        }
        [data-theme="light"] .nav-link:hover,
        [data-theme="light"] .nav-link:focus,
        [data-theme="light"] .nav-link.active {
            background-color: #1a1a2e;
            color: #ffffff !important;
        }
        [data-theme="light"] .btn-primary,
        [data-theme="light"] .see-more-btn {
            background-color: #ffffff;
            color: #1a1a2e;
            border-color: #1a1a2e;
        }
        [data-theme="light"] .btn-primary:hover,
        [data-theme="light"] .see-more-btn:hover {
            background-color: #1a1a2e;
            color: #ffffff !important;
        }
        [data-theme="light"] .billionaire-card,
        [data-theme="light"] .page-section,
        [data-theme="light"] .article-section,
        [data-theme="light"] .modal-content,
        [data-theme="light"] .bio,
        [data-theme="light"] .chart-section,
        [data-theme="light"] .wealth-comp,
        [data-theme="light"] .faq-section {
            background-color: #ffffff;
            border: 1px solid #e2e8f0;
        }
        [data-theme="light"] footer {
            background-color: #f1f5f9;
            color: #1a1a2e;
            border-top: 1px solid #cbd5e1;
        }
        [data-theme="light"] footer a {
            color: #1a1a2e;
        }
        [data-theme="light"] footer p,
        [data-theme="light"] footer .credit {
            color: #334155;
        }
        [data-theme="light"] .disclaimer-banner {
            background-color: #fef08a !important;
            color: #1a1a2e !important;
            border-bottom: 1px solid #eab308;
        }
"""

def update_file_contrast(file_path):
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    orig_content = content

    # 1. Replace legacy :root and [data-theme="light"] if present
    # Regex replace from :root { ... } [data-theme="light"] { ... }
    pattern = r':root\s*\{[^}]+\}\s*\[data-theme=["\']light["\']\]\s*\{[^}]+\}'
    if re.search(pattern, content):
        content = re.sub(pattern, HIGH_CONTRAST_ROOT, content, count=1)

    # 2. Add HIGH_CONTRAST_RULES inside </style> if not already added
    if "/* High-Contrast Readability Enforcement */" not in content and "</style>" in content:
        content = content.replace("</style>", HIGH_CONTRAST_RULES + "\n    </style>", 1)

    # 3. Clean up hardcoded muted colors on dark backgrounds
    content = content.replace('color: #cbd5e1;', 'color: #ffffff;')
    content = content.replace('color:#cbd5e1;', 'color:#ffffff;')
    content = content.replace('color: #94a3b8;', 'color: #f1f5f9;')
    content = content.replace('color:#94a3b8;', 'color:#f1f5f9;')
    content = content.replace('color: #64748b;', 'color: #e2e8f0;')
    content = content.replace('color:#64748b;', 'color:#e2e8f0;')

    # 4. Chart tick colors: replace '#e6e6e6' with '#ffffff'
    content = content.replace("ticks: { color: '#e6e6e6' }", "ticks: { color: '#ffffff' }")
    content = content.replace("ticks: {color: '#e6e6e6'}", "ticks: {color: '#ffffff'}")
    content = content.replace("labels: { color: '#e6e6e6' }", "labels: { color: '#ffffff' }")
    content = content.replace("const textColor = isLight ? '#212529' : '#e6e6e6';", "const textColor = isLight ? '#1a1a2e' : '#ffffff';")

    # 5. Buttons on bright backgrounds in spend-elon-money.html
    content = content.replace('color: #111827;', 'color: #1a1a2e; font-weight: 800;')

    # 6. Yellow banner text
    content = re.sub(r'\.disclaimer-banner\s*\{[^}]*color:\s*#000[^}]*\}',
                     '.disclaimer-banner { background-color: #ffeb3b; color: #1a1a2e !important; padding: 12px 20px; text-align: center; font-size: 0.92rem; font-weight: 700; border-bottom: 1px solid #f59e0b; position: sticky; top: 0; z-index: 101; }',
                     content)

    if content != orig_content:
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)
        return True
    return False

# Scan and update all HTML files
total_updated = 0
for root, dirs, files in os.walk(BASE_DIR):
    for f in files:
        if f.endswith(".html"):
            p = os.path.join(root, f)
            if update_file_contrast(p):
                total_updated += 1
                print(f"Updated contrast for: {p}")

print(f"\nCompleted! Total files updated: {total_updated}")
