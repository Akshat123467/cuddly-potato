#!/usr/bin/env python3
"""
Enforce #f9c74f as the text color across all pages for elements with a dark background.
1. In :root, set --text, --text-secondary, --text-muted, --neutral to #f9c74f.
2. In CSS, enforce that all text, paragraphs, headings, list items, tables, cards, nav-links, and footers on dark backgrounds render in #f9c74f.
3. Clean up any dark text (#1a1a2e, #0f172a, #000000, black) on dark backgrounds to #f9c74f.
4. Set Chart.js ticks and label colors to #f9c74f in dark mode.
5. Keep light background elements (yellow disclaimer banner) with dark #1a1a2e text.
"""

import os
import re

base_dir = "public/live-site"

F9C74F_CSS_BLOCK = """
        /* ===== EXPLICIT #f9c74f TEXT FOR DARK BACKGROUNDS ===== */
        :root {
            --primary: #1a1a2e;
            --secondary: #16213e;
            --accent: #f9c74f;
            --accent-text: #f9c74f;
            --text: #f9c74f;
            --text-secondary: #f9c74f;
            --text-muted: #f9c74f;
            --neutral: #f9c74f;
            --profit: #4ade80;
            --profit-text: #f9c74f;
            --loss: #f87171;
            --loss-text: #f9c74f;
            --card-bg: #16213e;
            --header-bg: #1a1a2e;
            --body-bg: #0f0f1a;
            --border-color: rgba(249, 199, 79, 0.35);
            --shadow: rgba(0, 0, 0, 0.5);
            --border-radius: 10px;
            --transition: all 0.25s ease;
        }

        /* All text on dark backgrounds is #f9c74f */
        body,
        p,
        li,
        td,
        th,
        label,
        h1,
        h2,
        h3,
        h4,
        h5,
        h6,
        a,
        .page-header p,
        .content-section p,
        .content-section li,
        .primary-source,
        .stat,
        .stat-label,
        .stat-value,
        .net-worth,
        .contact-details p,
        .faq-answer,
        .faq-question,
        .timeline-item,
        .timeline-year,
        .breadcrumb-trail,
        .breadcrumb-trail span,
        .breadcrumb-trail a,
        .response-item,
        .sources,
        .article-meta,
        footer,
        footer p,
        footer .credit,
        footer a,
        .billionaire-card h3,
        .billionaire-card p,
        .billionaire-card span,
        .nav-card p,
        .nav-link,
        .nav-link:hover,
        .nav-link:focus,
        .nav-link.active,
        .btn,
        .btn-primary,
        .btn-primary:hover,
        .see-more-btn,
        .see-more-btn:hover,
        .analysis-btn,
        .global-btn,
        .usa-btn,
        .india-btn,
        .learn-more-btn {
            color: #f9c74f !important;
        }

        .crown-animation, .logo i, .logo .fa-crown {
            color: #f9c74f !important;
        }

        /* Gain and Loss indicators retain distinct vibrant colors */
        .up, .profit, .card-flash-gain {
            color: #4ade80 !important;
        }
        .down, .loss, .card-flash-loss {
            color: #f87171 !important;
        }

        /* Disclaimer banner (yellow light background) maintains readable dark text */
        .disclaimer-banner {
            background-color: #ffeb3b !important;
            color: #1a1a2e !important;
            font-weight: 700;
        }
        .disclaimer-banner p, .disclaimer-banner strong, .disclaimer-banner span {
            color: #1a1a2e !important;
            font-weight: 700;
        }

        /* Light Theme Overrides (when explicitly toggled to light) */
        [data-theme="light"] {
            --primary: #ffffff;
            --secondary: #f1f5f9;
            --accent: #FFA500;
            --accent-text: #1a1a2e;
            --text: #1a1a2e;
            --text-secondary: #1a1a2e;
            --text-muted: #334155;
            --neutral: #1a1a2e;
            --card-bg: #ffffff;
            --header-bg: #ffffff;
            --body-bg: #f8fafc;
            --border-color: #cbd5e1;
        }
        [data-theme="light"] body,
        [data-theme="light"] p,
        [data-theme="light"] li,
        [data-theme="light"] td,
        [data-theme="light"] h2,
        [data-theme="light"] h3,
        [data-theme="light"] h4,
        [data-theme="light"] .page-header p,
        [data-theme="light"] footer,
        [data-theme="light"] footer a,
        [data-theme="light"] footer p,
        [data-theme="light"] .faq-answer,
        [data-theme="light"] .contact-details p {
            color: #1a1a2e !important;
        }
        [data-theme="light"] h1,
        [data-theme="light"] .page-header h1 {
            color: #FFA500 !important;
        }
        [data-theme="light"] .logo i {
            color: #FFA500 !important;
        }
        [data-theme="light"] .net-worth {
            color: #FFA500 !important;
        }
        [data-theme="light"] .nav-link {
            background-color: #f1f5f9;
            color: #1a1a2e !important;
            border-color: #cbd5e1;
        }
        [data-theme="light"] .disclaimer-banner {
            background-color: #fef08a !important;
            color: #1a1a2e !important;
        }
"""

def update_file(p):
    with open(p, "r", encoding="utf-8") as f:
        content = f.read()

    orig = content

    # 1. Update :root variables
    content = re.sub(r'--text:\s*#[0-9a-fA-F]{3,6};', '--text: #f9c74f;', content)
    content = re.sub(r'--text-secondary:\s*#[0-9a-fA-F]{3,6};', '--text-secondary: #f9c74f;', content)
    content = re.sub(r'--text-muted:\s*#[0-9a-fA-F]{3,6};', '--text-muted: #f9c74f;', content)
    content = re.sub(r'--neutral:\s*#[0-9a-fA-F]{3,6};', '--neutral: #f9c74f;', content)

    # 2. Clean up any inline dark color on buttons or cards
    content = content.replace("color: #0f172a;", "color: #f9c74f;")
    content = content.replace("color:#0f172a;", "color:#f9c74f;")
    content = content.replace("color: #111827;", "color: #f9c74f;")
    content = content.replace("color:#111827;", "color:#f9c74f;")

    # 3. In Chart.js, ensure textColor is #f9c74f on dark
    content = content.replace("const textColor = isLight ? '#1a1a2e' : '#ffffff';", "const textColor = isLight ? '#1a1a2e' : '#f9c74f';")
    content = content.replace("ticks: { color: '#ffffff' }", "ticks: { color: '#f9c74f' }")
    content = content.replace("ticks: {color: '#ffffff'}", "ticks: {color: '#f9c74f'}")
    content = content.replace("labels: { color: '#ffffff' }", "labels: { color: '#f9c74f' }")

    # 4. Replace or insert F9C74F_CSS_BLOCK
    if "/* ===== EXPLICIT #f9c74f TEXT FOR DARK BACKGROUNDS ===== */" in content:
        content = re.sub(
            r'/\* ===== EXPLICIT #f9c74f TEXT FOR DARK BACKGROUNDS ===== \*/.*?(?=</style>)',
            F9C74F_CSS_BLOCK.strip() + "\n    ",
            content,
            flags=re.DOTALL
        )
    elif "/* ===== STRICT HIGH-CONTRAST TEXT FOR DARK BACKGROUNDS ===== */" in content:
        content = re.sub(
            r'/\* ===== STRICT HIGH-CONTRAST TEXT FOR DARK BACKGROUNDS ===== \*/.*?(?=</style>)',
            F9C74F_CSS_BLOCK.strip() + "\n    ",
            content,
            flags=re.DOTALL
        )
    elif "</style>" in content:
        content = content.replace("</style>", F9C74F_CSS_BLOCK + "\n    </style>", 1)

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
                print(f"Applied #f9c74f dark background text in: {p}")

print(f"\nCompleted! Updated {updated_count} files.")
