#!/usr/bin/env python3
"""
Comprehensive High-Contrast Enforcement for Dark Backgrounds:
1. Ensure text color on dark backgrounds is pure white (#ffffff) or bright gold (#f9c74f) / orange (#FFA500).
2. Clean up any remaining muted colors (#f1f5f9, #e2e8f0, #cbd5e1, #94a3b8, #a5a5a5, #61a5c2) on dark backgrounds to #ffffff or #f9c74f.
3. Keep light background elements (disclaimer banner, buy/sell buttons, badges) with dark #1a1a2e text.
"""

import os
import re

base_dir = "public/live-site"

DARK_HIGH_CONTRAST_BLOCK = """
        /* ===== STRICT HIGH-CONTRAST TEXT FOR DARK BACKGROUNDS ===== */
        :root {
            --primary: #1a1a2e;
            --secondary: #16213e;
            --accent: #f9c74f;
            --accent-text: #1a1a2e;
            --text: #ffffff;
            --text-secondary: #ffffff;
            --text-muted: #ffffff;
            --profit: #4ade80;
            --profit-text: #1a1a2e;
            --loss: #f87171;
            --loss-text: #ffffff;
            --neutral: #ffffff;
            --card-bg: #16213e;
            --header-bg: #1a1a2e;
            --body-bg: #0f0f1a;
            --border-color: rgba(255, 255, 255, 0.25);
            --shadow: rgba(0, 0, 0, 0.5);
            --border-radius: 10px;
            --transition: all 0.25s ease;
        }

        /* On dark surfaces, all body copy, paragraphs, and list items must be pure white #ffffff */
        body,
        p,
        li,
        td,
        th,
        div,
        label,
        .page-header p,
        .content-section p,
        .content-section li,
        .primary-source,
        .stat,
        .stat-label,
        .contact-details p,
        .faq-answer,
        .timeline-item,
        .breadcrumb-trail,
        .breadcrumb-trail span,
        .response-item,
        .sources,
        .article-meta,
        footer,
        footer p,
        footer .credit,
        .billionaire-card h3,
        .nav-card p,
        .nav-link,
        .btn-primary,
        .see-more-btn {
            color: #ffffff;
        }

        /* Headings and key figures render in high-visibility bright colors */
        h1, .page-header h1, .game-hero h1 {
            color: #FFA500 !important;
        }
        h2, h3, h4,
        .net-worth,
        .stat-value,
        .faq-question,
        .timeline-year,
        .stat strong {
            color: #f9c74f !important;
        }
        .logo i, .logo .fa-crown, .crown-animation, .fa-crown {
            color: #FFA500 !important;
        }
        a {
            color: #f9c74f;
        }
        a:hover, a:focus {
            color: #ffffff;
            text-decoration: underline;
        }
        .up, .profit {
            color: #4ade80 !important;
        }
        .down, .loss {
            color: #f87171 !important;
        }

        /* Elements with light backgrounds MUST maintain dark #1a1a2e text */
        .disclaimer-banner {
            background-color: #ffeb3b !important;
            color: #1a1a2e !important;
            font-weight: 700;
        }
        .disclaimer-banner p, .disclaimer-banner strong {
            color: #1a1a2e !important;
            font-weight: 700;
        }
        .rank-badge {
            background-color: #FFA500 !important;
            color: #1a1a2e !important;
            font-weight: 800;
        }
        .btn-buy {
            background: #4ade80 !important;
            color: #1a1a2e !important;
            font-weight: 800;
        }
        .btn-sell {
            background: #f87171 !important;
            color: #1a1a2e !important;
            font-weight: 800;
        }
        .receipt-card, .receipt-card * {
            color: #1a1a2e !important;
        }

        /* Light Theme Overrides (Dark Text #1a1a2e on Light) */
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
        [data-theme="light"] div,
        [data-theme="light"] span,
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
        [data-theme="light"] .nav-link:hover,
        [data-theme="light"] .nav-link.active {
            background-color: #FFA500;
            color: #1a1a2e !important;
        }
        [data-theme="light"] .btn-primary,
        [data-theme="light"] .see-more-btn {
            background-color: #ffffff;
            color: #1a1a2e !important;
            border-color: #1a1a2e;
        }
        [data-theme="light"] .btn-primary:hover,
        [data-theme="light"] .see-more-btn:hover {
            background-color: #1a1a2e;
            color: #ffffff !important;
        }
        [data-theme="light"] .disclaimer-banner {
            background-color: #fef08a !important;
            color: #1a1a2e !important;
        }
"""

def process_file(p):
    with open(p, "r", encoding="utf-8") as f:
        content = f.read()

    orig = content

    # 1. Update :root text variables to #ffffff
    content = re.sub(r'--text-secondary:\s*#[0-9a-fA-F]{3,6};', '--text-secondary: #ffffff;', content)
    content = re.sub(r'--text-muted:\s*#[0-9a-fA-F]{3,6};', '--text-muted: #ffffff;', content)
    content = re.sub(r'--neutral:\s*#[0-9a-fA-F]{3,6};', '--neutral: #ffffff;', content)

    # 2. Replace hardcoded inline muted colors on dark backgrounds with #ffffff or #f9c74f
    content = content.replace('color: #f1f5f9;', 'color: #ffffff;')
    content = content.replace('color:#f1f5f9;', 'color:#ffffff;')
    content = content.replace('color: #e2e8f0;', 'color: #ffffff;')
    content = content.replace('color:#e2e8f0;', 'color:#ffffff;')
    content = content.replace('color: #cbd5e1;', 'color: #ffffff;')
    content = content.replace('color:#cbd5e1;', 'color:#ffffff;')
    content = content.replace('color: #94a3b8;', 'color: #ffffff;')
    content = content.replace('color:#94a3b8;', 'color:#ffffff;')
    content = content.replace('color: #a5a5a5;', 'color: #ffffff;')
    content = content.replace('color:#a5a5a5;', 'color:#ffffff;')
    content = content.replace('color: #e0e1dd;', 'color: #ffffff;')
    content = content.replace('color:#e0e1dd;', 'color:#ffffff;')
    content = content.replace('color: #61a5c2;', 'color: #f9c74f;')
    content = content.replace('color:#61a5c2;', 'color:#f9c74f;')

    # 3. Add or replace the DARK_HIGH_CONTRAST_BLOCK
    if "/* ===== STRICT HIGH-CONTRAST TEXT FOR DARK BACKGROUNDS ===== */" in content:
        # replace existing block
        content = re.sub(r'/\* ===== STRICT HIGH-CONTRAST TEXT FOR DARK BACKGROUNDS ===== \*/.*?(?=</style>)',
                         DARK_HIGH_CONTRAST_BLOCK.strip() + "\n",
                         content,
                         flags=re.DOTALL)
    elif "</style>" in content:
        content = content.replace("</style>", DARK_HIGH_CONTRAST_BLOCK + "\n    </style>", 1)

    if content != orig:
        with open(p, "w", encoding="utf-8") as f:
            f.write(content)
        return True
    return False

updated = 0
for root, dirs, files in os.walk(base_dir):
    for f in files:
        if f.endswith(".html"):
            p = os.path.join(root, f)
            if process_file(p):
                updated += 1
                print(f"Enforced high-contrast dark text in: {p}")

print(f"\nDone! Updated {updated} files.")
