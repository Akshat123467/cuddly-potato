#!/usr/bin/env python3
"""
Comprehensive Contrast, Theme, and Redirect Fixer:
1. Profiles: Fix dark-on-dark text in dark mode and light mode.
   - Dark mode: text is bright crisp white (#ffffff / #f1f5f9), headings #f9c74f.
   - Light mode: card backgrounds are clean white (#ffffff), text is deep black (#0f172a), headings #b45309.
   - Disclaimer banner: sleek styled banner matching theme.
   - Navigation: 'Articles' points to '../articles.html' (NEVER '../index.html#articles').
   - Breadcrumbs: 'Billionaire Profiles' is a span or points to directory (NO '../index.html#global').
2. Insights:
   - Same high-contrast theme rules.
   - Nav and breadcrumbs point to '../articles.html' (NEVER '../index.html#articles').
3. Spend-elon-money:
   - Nav points to 'articles.html' (NEVER 'index.html#articles').
4. Analysis:
   - Nav points to 'articles.html'.
5. Index.html:
   - Nav points to 'articles.html'.
"""

import os
import re

BASE_DIR = "public/live-site"

HIGH_CONTRAST_CSS = """
        /* ===== BULLETPROOF HIGH-CONTRAST THEME SYSTEM ===== */
        :root, [data-theme="dark"] {
            --primary: #1a1a2e;
            --secondary: #16213e;
            --accent: #f9c74f;
            --accent-hover: #ffd166;
            --text: #ffffff;
            --text-secondary: #f1f5f9;
            --text-muted: #cbd5e1;
            --card-bg: #16213e;
            --header-bg: #1a1a2e;
            --body-bg: #0f0f1a;
            --border-color: rgba(255, 255, 255, 0.15);
            --table-bg: rgba(255, 255, 255, 0.04);
            --table-border: #475569;
            --table-text: #ffffff;
            --table-th-bg: rgba(249, 199, 79, 0.18);
            --table-th-color: #f9c74f;
            --banner-bg: rgba(249, 199, 79, 0.15);
            --banner-text: #ffffff;
            --banner-border: #f9c74f;
        }

        [data-theme="light"] {
            --primary: #f8fafc;
            --secondary: #ffffff;
            --accent: #b45309;
            --accent-hover: #92400e;
            --text: #0f172a;
            --text-secondary: #1e293b;
            --text-muted: #334155;
            --card-bg: #ffffff;
            --header-bg: #ffffff;
            --body-bg: #f1f5f9;
            --border-color: #e2e8f0;
            --table-bg: #ffffff;
            --table-border: #cbd5e1;
            --table-text: #0f172a;
            --table-th-bg: #fef3c7;
            --table-th-color: #92400e;
            --banner-bg: #fef3c7;
            --banner-text: #92400e;
            --banner-border: #d97706;
        }

        /* Dark Mode High-Contrast Overrides */
        [data-theme="dark"] body,
        body {
            background-color: var(--body-bg) !important;
            color: #ffffff !important;
        }
        [data-theme="dark"] p,
        [data-theme="dark"] li,
        [data-theme="dark"] td,
        [data-theme="dark"] div,
        [data-theme="dark"] span {
            color: #f1f5f9;
        }
        [data-theme="dark"] strong,
        [data-theme="dark"] b {
            color: #ffffff !important;
        }
        [data-theme="dark"] h1,
        [data-theme="dark"] h2,
        [data-theme="dark"] h3,
        [data-theme="dark"] h4 {
            color: #f9c74f !important;
        }

        /* Light Mode High-Contrast Overrides (Black text on White Background) */
        [data-theme="light"] body {
            background-color: #f1f5f9 !important;
            color: #0f172a !important;
        }
        [data-theme="light"] p,
        [data-theme="light"] li,
        [data-theme="light"] td,
        [data-theme="light"] div,
        [data-theme="light"] span {
            color: #0f172a;
        }
        [data-theme="light"] strong,
        [data-theme="light"] b {
            color: #000000 !important;
        }
        [data-theme="light"] h1,
        [data-theme="light"] h2,
        [data-theme="light"] h3,
        [data-theme="light"] h4 {
            color: #b45309 !important;
        }

        /* Card and Section Container Contrast */
        .wealth-sources, .current-developments, .historical-context, 
        .competitive-analysis, .faq-section, .tesla-transformation,
        .starlink-strategy, .xai-race, .challenges, .historical-perspective,
        .future-projections, .source-details, .net-worth-comparison,
        .article-card, .timeline, section.bio, .chart-section, .wealth-comp {
            background-color: var(--card-bg) !important;
            color: var(--text) !important;
            border: 1px solid var(--border-color) !important;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
        }

        [data-theme="light"] .wealth-sources,
        [data-theme="light"] .current-developments,
        [data-theme="light"] .historical-context,
        [data-theme="light"] .competitive-analysis,
        [data-theme="light"] .faq-section,
        [data-theme="light"] .tesla-transformation,
        [data-theme="light"] .starlink-strategy,
        [data-theme="light"] .xai-race,
        [data-theme="light"] .challenges,
        [data-theme="light"] .historical-perspective,
        [data-theme="light"] .future-projections,
        [data-theme="light"] .source-details,
        [data-theme="light"] .net-worth-comparison,
        [data-theme="light"] section.bio,
        [data-theme="light"] .timeline {
            background-color: #ffffff !important;
            color: #0f172a !important;
            border: 1px solid #e2e8f0 !important;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06) !important;
        }

        /* Table Contrast */
        table {
            background-color: var(--table-bg) !important;
            border-collapse: collapse !important;
            width: 100% !important;
        }
        table td {
            color: var(--table-text) !important;
            border: 1px solid var(--table-border) !important;
            background-color: var(--table-bg) !important;
        }
        table th {
            color: var(--table-th-color) !important;
            background-color: var(--table-th-bg) !important;
            border: 1px solid var(--table-border) !important;
        }

        /* Disclaimer Banner */
        .disclaimer-banner {
            background: var(--banner-bg) !important;
            color: var(--banner-text) !important;
            border-bottom: 1.5px solid var(--banner-border) !important;
            padding: 10px 20px;
            text-align: center;
            font-size: 0.9rem;
            position: sticky;
            top: 0;
            z-index: 101;
        }
        .disclaimer-banner strong {
            color: var(--banner-text) !important;
        }
"""

def enhance_profiles():
    profiles_dir = os.path.join(BASE_DIR, "profiles")
    for f in sorted(os.listdir(profiles_dir)):
        if not f.endswith(".html"):
            continue
        fpath = os.path.join(profiles_dir, f)
        with open(fpath, "r", encoding="utf-8") as fp:
            content = fp.read()

        # Inject HIGH_CONTRAST_CSS into <style>...</style>
        if "/* ===== BULLETPROOF HIGH-CONTRAST THEME SYSTEM ===== */" not in content:
            content = content.replace("</style>", HIGH_CONTRAST_CSS + "\n    </style>", 1)

        # Fix Header Navigation: Articles -> '../articles.html' (NEVER '../index.html#articles')
        profile_nav = '''<nav id="mainNav">
                <ul>
                    <li><a href="../index.html" class="nav-link"><i class="fas fa-home"></i> Home</a></li>
                    <li><a href="../articles.html" class="nav-link"><i class="fas fa-newspaper"></i> Articles &amp; Insights</a></li>
                    <li><a href="../spend-elon-money.html" class="nav-link" style="color:#4ade80;"><i class="fas fa-gamepad"></i> Spend $1T Game</a></li>
                    <li><a href="../analysis.html" class="nav-link"><i class="fas fa-chart-line"></i> Macro Trends</a></li>
                    <li><a href="../profiles/elon-musk.html" class="nav-link"><i class="fas fa-user-tie"></i> Elon Musk</a></li>
                    <li><a href="../profiles/mukesh-ambani.html" class="nav-link" style="color:#ff9933;"><i class="fas fa-building"></i> Ambani (₹ Cr)</a></li>
                    <li><a href="../about.html" class="nav-link"><i class="fas fa-info-circle"></i> About</a></li>
                </ul>
            </nav>'''
        content = re.sub(r'<nav id="mainNav">.*?</nav>', profile_nav, content, flags=re.DOTALL)

        # Fix Breadcrumbs: 'Billionaires' link -> span (no bounce to home #global)
        content = re.sub(
            r'<a href="\.\./index\.html#global"[^>]*>Billionaires</a>',
            r'<span style="color: var(--text-muted);">Billionaires</span>',
            content
        )

        with open(fpath, "w", encoding="utf-8") as fp:
            fp.write(content)
        print(f"Updated profile: {f}")

def enhance_insights():
    insights_dir = os.path.join(BASE_DIR, "insights")
    for f in sorted(os.listdir(insights_dir)):
        if not f.endswith(".html") or f == "index.html":
            continue
        fpath = os.path.join(insights_dir, f)
        with open(fpath, "r", encoding="utf-8") as fp:
            content = fp.read()

        if "/* ===== BULLETPROOF HIGH-CONTRAST THEME SYSTEM ===== */" not in content:
            content = content.replace("</style>", HIGH_CONTRAST_CSS + "\n    </style>", 1)

        # Fix Header Navigation: Articles -> '../articles.html' (NEVER '../index.html#articles')
        insight_nav = '''<nav id="mainNav">
                <ul>
                    <li><a href="../index.html" class="nav-link"><i class="fas fa-home"></i> Home</a></li>
                    <li><a href="../articles.html" class="nav-link active"><i class="fas fa-newspaper"></i> All Articles</a></li>
                    <li><a href="../spend-elon-money.html" class="nav-link" style="color:#4ade80;"><i class="fas fa-gamepad"></i> Spend $1T Game</a></li>
                    <li><a href="../profiles/elon-musk.html" class="nav-link"><i class="fas fa-user-tie"></i> Elon Musk</a></li>
                    <li><a href="../profiles/mukesh-ambani.html" class="nav-link" style="color:#ff9933;"><i class="fas fa-building"></i> Ambani (₹ Cr)</a></li>
                    <li><a href="../about.html" class="nav-link"><i class="fas fa-info-circle"></i> About</a></li>
                </ul>
            </nav>'''
        content = re.sub(r'<nav id="mainNav">.*?</nav>', insight_nav, content, flags=re.DOTALL)

        # Fix Breadcrumbs: 'Insights & Articles' -> '../articles.html'
        content = re.sub(
            r'<a href="\.\./index\.html#articles"[^>]*>Insights &amp; Articles</a>',
            r'<a href="../articles.html" style="color: var(--accent); text-decoration: none;">Articles &amp; Insights</a>',
            content
        )

        with open(fpath, "w", encoding="utf-8") as fp:
            fp.write(content)
        print(f"Updated insight: {f}")

def enhance_spend_elon():
    fpath = os.path.join(BASE_DIR, "spend-elon-money.html")
    with open(fpath, "r", encoding="utf-8") as fp:
        content = fp.read()

    if "/* ===== BULLETPROOF HIGH-CONTRAST THEME SYSTEM ===== */" not in content:
        content = content.replace("</style>", HIGH_CONTRAST_CSS + "\n    </style>", 1)

    spend_nav = '''<nav>
                <ul>
                    <li><a href="index.html"><i class="fas fa-home"></i> Home</a></li>
                    <li><a href="articles.html"><i class="fas fa-newspaper"></i> Articles</a></li>
                    <li><a href="spend-elon-money.html" class="active" style="color:#4ade80; font-weight: 700;"><i class="fas fa-gamepad"></i> Spend $1T Game</a></li>
                    <li><a href="profiles/elon-musk.html"><i class="fas fa-user-tie"></i> Elon Musk Profile</a></li>
                    <li><a href="insights/first-trillionaire-race.html"><i class="fas fa-chart-line"></i> Trillion Analysis</a></li>
                </ul>
            </nav>'''
    content = re.sub(r'<nav>.*?</nav>', spend_nav, content, flags=re.DOTALL)

    with open(fpath, "w", encoding="utf-8") as fp:
        fp.write(content)
    print("Updated spend-elon-money.html")

def enhance_analysis():
    fpath = os.path.join(BASE_DIR, "analysis.html")
    with open(fpath, "r", encoding="utf-8") as fp:
        content = fp.read()

    if "/* ===== BULLETPROOF HIGH-CONTRAST THEME SYSTEM ===== */" not in content:
        content = content.replace("</style>", HIGH_CONTRAST_CSS + "\n    </style>", 1)

    analysis_nav = '''<nav>
        <a href="index.html"><i class="fas fa-home"></i> Home</a>
        <a href="articles.html"><i class="fas fa-newspaper"></i> Articles &amp; Insights</a>
        <a href="spend-elon-money.html" style="color:#4ade80;">Spend $1T Game</a>
        <a href="profiles/elon-musk.html">Elon Musk Profile</a>
        <a href="profiles/mukesh-ambani.html" style="color:#ff9933;">Ambani (₹ Cr)</a>
        <a href="about.html">About</a>
      </nav>'''
    content = re.sub(r'<nav>.*?</nav>', analysis_nav, content, flags=re.DOTALL)

    with open(fpath, "w", encoding="utf-8") as fp:
        fp.write(content)
    print("Updated analysis.html")

def enhance_index():
    fpath = os.path.join(BASE_DIR, "index.html")
    with open(fpath, "r", encoding="utf-8") as fp:
        content = fp.read()

    if "/* ===== BULLETPROOF HIGH-CONTRAST THEME SYSTEM ===== */" not in content:
        content = content.replace("</style>", HIGH_CONTRAST_CSS + "\n    </style>", 1)

    # In main nav, make sure 'Articles' points to 'articles.html' (direct page, NO redirect!)
    content = content.replace('href="#articles" class="nav-link"', 'href="articles.html" class="nav-link"')

    # In footer links, make sure Financial Insights header or link points to 'articles.html'
    content = content.replace('href="#articles"', 'href="articles.html"')

    with open(fpath, "w", encoding="utf-8") as fp:
        fp.write(content)
    print("Updated index.html")

if __name__ == "__main__":
    enhance_profiles()
    enhance_insights()
    enhance_spend_elon()
    enhance_analysis()
    enhance_index()
    print("ALL pages successfully updated!")
