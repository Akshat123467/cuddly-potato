import re
import os
import glob

# Pristine High-Contrast Yellow/Gold Theme CSS
PRISTINE_THEME_CSS = """
        /* ===== BULLETPROOF HIGH-CONTRAST GOLD & NAVY THEME SYSTEM ===== */
        :root, [data-theme="dark"] {
            --primary: #0b0f19;
            --secondary: #16213e;
            --accent: #f9c74f;
            --accent-hover: #ffd166;
            --text: #ffffff;
            --text-secondary: #f1f5f9;
            --text-muted: #cbd5e1;
            --card-bg: #16213e;
            --header-bg: #111827;
            --body-bg: #0b0f19;
            --border-color: rgba(255, 255, 255, 0.15);
            --table-bg: #16213e;
            --table-alt-bg: #1a2238;
            --table-border: #475569;
            --table-text: #ffffff;
            --table-th-bg: rgba(249, 199, 79, 0.22);
            --table-th-color: #f9c74f;
            --banner-bg: rgba(249, 199, 79, 0.15);
            --banner-text: #f9c74f;
            --banner-border: #f9c74f;
            --link-color: #f9c74f;
        }

        [data-theme="light"] {
            --primary: #f8fafc;
            --secondary: #ffffff;
            --accent: #d97706;
            --accent-hover: #f59e0b;
            --text: #0f172a;
            --text-secondary: #1e293b;
            --text-muted: #475569;
            --card-bg: #ffffff;
            --header-bg: #ffffff;
            --body-bg: #f8fafc;
            --border-color: #e2e8f0;
            --table-bg: #ffffff;
            --table-alt-bg: #f8fafc;
            --table-border: #cbd5e1;
            --table-text: #0f172a;
            --table-th-bg: #fef3c7;
            --table-th-color: #b45309;
            --banner-bg: #fef3c7;
            --banner-text: #92400e;
            --banner-border: #f59e0b;
            --link-color: #d97706;
        }

        /* Dark Mode High-Contrast Rules (Bright White Text & Vibrant Yellow Headings) */
        [data-theme="dark"] body,
        body {
            background-color: #0b0f19 !important;
            color: #ffffff !important;
        }
        [data-theme="dark"] p,
        [data-theme="dark"] li,
        [data-theme="dark"] td {
            color: #f1f5f9 !important;
        }
        [data-theme="dark"] strong,
        [data-theme="dark"] b {
            color: #ffffff !important;
        }
        [data-theme="dark"] h1,
        [data-theme="dark"] h2,
        [data-theme="dark"] h3,
        [data-theme="dark"] h4,
        [data-theme="dark"] h5,
        [data-theme="dark"] h6 {
            color: #f9c74f !important;
        }
        [data-theme="dark"] a:not(.btn):not(.nav-link):not(.logo) {
            color: #f9c74f !important;
        }

        /* Light Mode High-Contrast Rules (Crisp Black on White, Yellow/Gold Accents) */
        [data-theme="light"] body {
            background-color: #f8fafc !important;
            color: #0f172a !important;
        }
        [data-theme="light"] p,
        [data-theme="light"] li,
        [data-theme="light"] td {
            color: #0f172a !important;
        }
        [data-theme="light"] strong,
        [data-theme="light"] b {
            color: #000000 !important;
        }
        [data-theme="light"] h1,
        [data-theme="light"] h2,
        [data-theme="light"] h3,
        [data-theme="light"] h4,
        [data-theme="light"] h5,
        [data-theme="light"] h6 {
            color: #0f172a !important;
        }
        [data-theme="light"] a:not(.btn):not(.nav-link):not(.logo) {
            color: #d97706 !important;
        }

        /* Cards and Sections */
        .wealth-sources, .current-developments, .historical-context, 
        .competitive-analysis, .faq-section, .tesla-transformation,
        .starlink-strategy, .xai-race, .challenges, .historical-perspective,
        .future-projections, .source-details, .net-worth-comparison,
        .article-card, .timeline, section.bio, .chart-section, .wealth-comp,
        .philanthropy-section, .career-section, .business-empire, .nav-card,
        .overview-card, .methodology-box, .profile-card, .content-section,
        .insight-box {
            background-color: #16213e !important;
            color: #f1f5f9 !important;
            border: 1px solid rgba(255, 255, 255, 0.15) !important;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.25);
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
        [data-theme="light"] .article-card,
        [data-theme="light"] .timeline,
        [data-theme="light"] section.bio,
        [data-theme="light"] .chart-section,
        [data-theme="light"] .wealth-comp,
        [data-theme="light"] .insight-box,
        [data-theme="light"] .nav-card,
        [data-theme="light"] .content-section {
            background-color: #ffffff !important;
            color: #0f172a !important;
            border: 1px solid #e2e8f0 !important;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.06) !important;
        }

        /* Specific Lists inside Sections (like Tesla, SpaceX, xAI bullet points) */
        .source-details ul,
        .source-details li,
        .wealth-sources ul,
        .wealth-sources li,
        .timeline ul,
        .timeline li {
            color: #f1f5f9 !important;
        }
        .source-details ul li strong,
        .wealth-sources ul li strong,
        .timeline ul li strong {
            color: #ffffff !important;
        }
        [data-theme="light"] .source-details ul,
        [data-theme="light"] .source-details li,
        [data-theme="light"] .wealth-sources ul,
        [data-theme="light"] .wealth-sources li,
        [data-theme="light"] .timeline ul,
        [data-theme="light"] .timeline li {
            color: #0f172a !important;
        }
        [data-theme="light"] .source-details ul li strong,
        [data-theme="light"] .wealth-sources ul li strong,
        [data-theme="light"] .timeline ul li strong {
            color: #000000 !important;
        }

        /* ===== SPEND ELON GAME SECTION BULLETPROOF VISIBILITY ===== */
        .spend-game-section {
            background: linear-gradient(135deg, #16213e, #0b0f19) !important;
            border: 2px solid #f9c74f !important;
            border-radius: 14px !important;
            padding: 30px 20px !important;
            color: #ffffff !important;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6) !important;
        }
        .spend-game-section h2 {
            color: #f9c74f !important;
            border: none !important;
            padding-left: 0 !important;
            text-align: center !important;
            font-size: clamp(1.6rem, 3.5vw, 2.4rem) !important;
            font-weight: 900 !important;
        }
        .spend-game-section h2::before {
            display: none !important;
        }
        .spend-game-section p {
            color: #f1f5f9 !important;
            text-align: center !important;
            font-size: 1rem !important;
            line-height: 1.6 !important;
            max-width: 760px !important;
            margin: 0 auto 20px auto !important;
        }
        .spend-game-section .spend-balance-bar {
            background: linear-gradient(135deg, #1a2238, #0f172a) !important;
            border: 2px solid #f9c74f !important;
            box-shadow: 0 8px 30px rgba(0,0,0,0.7) !important;
            color: #ffffff !important;
        }
        .spend-game-section .spend-balance-bar * {
            box-sizing: border-box;
        }
        .spend-game-section .spend-balance-bar .balance-display,
        #balanceDisplay {
            color: #4ade80 !important;
            font-weight: 900 !important;
            text-shadow: 0 0 25px rgba(74, 222, 128, 0.45) !important;
        }
        .spend-game-section #balanceInrDisplay,
        #balanceInrDisplay {
            color: #f9c74f !important;
            font-weight: 700 !important;
        }
        .spend-game-section #totalSpentText,
        #totalSpentText {
            color: #f9c74f !important;
        }
        .spend-game-section #pctSpentText,
        #pctSpentText {
            color: #f87171 !important;
        }
        .spend-game-section .spend-card {
            background: #16213e !important;
            border: 1px solid rgba(255, 255, 255, 0.15) !important;
            color: #ffffff !important;
        }
        .spend-game-section .spend-card h3 {
            color: #f9c74f !important;
        }
        .spend-game-section .spend-card .btn-buy,
        .btn-buy {
            background: #4ade80 !important;
            color: #0f172a !important;
            font-weight: 800 !important;
        }
        .spend-game-section .spend-card .btn-sell,
        .btn-sell {
            background: #ef4444 !important;
            color: #ffffff !important;
            font-weight: 800 !important;
        }

        /* Disclaimer Banner */
        .disclaimer-banner {
            background: rgba(249, 199, 79, 0.15) !important;
            color: #f9c74f !important;
            border-bottom: 1.5px solid #f9c74f !important;
            padding: 10px 20px;
            text-align: center;
            font-size: 0.9rem;
            position: sticky;
            top: 0;
            z-index: 101;
        }
        .disclaimer-banner strong,
        .disclaimer-banner p {
            color: #ffffff !important;
            margin: 0 !important;
        }
        .disclaimer-banner strong {
            color: #f9c74f !important;
        }

        /* Tables */
        table {
            background-color: var(--table-bg) !important;
            border-collapse: collapse !important;
            width: 100% !important;
        }
        table tr:nth-child(even) td {
            background-color: var(--table-alt-bg) !important;
        }
        table td {
            color: var(--table-text) !important;
            border: 1px solid var(--table-border) !important;
            background-color: var(--table-bg) !important;
            padding: 10px 12px !important;
        }
        table th {
            color: var(--table-th-color) !important;
            background-color: var(--table-th-bg) !important;
            border: 1px solid var(--table-border) !important;
            padding: 12px 14px !important;
            font-weight: 700 !important;
        }
        [data-theme="light"] table td {
            color: #0f172a !important;
            background-color: #ffffff !important;
            border-color: #cbd5e1 !important;
        }
        [data-theme="light"] table tr:nth-child(even) td {
            background-color: #f8fafc !important;
        }
        [data-theme="light"] table th {
            color: #0f172a !important;
            background-color: #fef3c7 !important;
            border-color: #cbd5e1 !important;
        }
"""

all_files = glob.glob('public/live-site/**/*.html', recursive=True)

for filepath in all_files:
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Force data-theme="dark" on <html> tag
    content = re.sub(r'<html\b([^>]*?)>', lambda m: '<html data-theme="dark"' + re.sub(r'\s*data-theme="[^"]*"', '', m.group(1)) + '>', content, count=1)

    # 2. Remove all previous BULLETPROOF HIGH-CONTRAST blocks
    content = re.sub(
        r'/\*\s*=====\s*BULLETPROOF HIGH-CONTRAST.*?/\*\s*Tables\s*\*/\s*table\s*\{[^}]*\}\s*table\s+tr:nth-child\(even\)\s+td\s*\{[^}]*\}\s*table\s+td\s*\{[^}]*\}\s*table\s+th\s*\{[^}]*\}\s*\[data-theme="light"\]\s+table\s+td\s*\{[^}]*\}\s*\[data-theme="light"\]\s+table\s+tr:nth-child\(even\)\s+td\s*\{[^}]*\}\s*\[data-theme="light"\]\s+table\s+th\s*\{[^}]*\}',
        '',
        content,
        flags=re.DOTALL
    )
    # Also clean up any other BULLETPROOF HIGH-CONTRAST blocks
    content = re.sub(
        r'/\*\s*=====\s*BULLETPROOF HIGH-CONTRAST.*?(?=</style>)',
        '',
        content,
        flags=re.DOTALL
    )

    # 3. Replace all remaining #92400e and #b45309 with #f9c74f
    content = content.replace('#92400e', '#f9c74f')
    content = content.replace('#b45309', '#f9c74f')

    # 4. Inject PRISTINE_THEME_CSS right before </style> or inside <head>
    if '</style>' in content:
        content = content.replace('</style>', PRISTINE_THEME_CSS + '\n    </style>', 1)
    else:
        content = content.replace('</head>', '<style>' + PRISTINE_THEME_CSS + '</style>\n</head>', 1)

    # 5. Reset theme toggle in JavaScript to always default to 'dark'
    content = re.sub(
        r"const savedTheme = localStorage\.getItem\('theme'\) \|\| 'dark';",
        "localStorage.setItem('theme', 'dark');\n            const savedTheme = 'dark';",
        content
    )

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

print(f"Processed {len(all_files)} files with pristine yellow & white theme!")
