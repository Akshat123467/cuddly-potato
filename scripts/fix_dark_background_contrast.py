import re
import os
import glob
import zipfile

MASTER_CONTRAST_CSS = """
        /* ==========================================================================
           BULLETPROOF HIGH-CONTRAST READABILITY & CONTRAST ENFORCEMENT
           Requirements:
           1. In Light Theme:
              - Header MUST be crisp white (#ffffff) with bold dark (#1a1a2e) "Billionaire Watch" logo text.
              - Crown icon and main H1 MUST be #FFA500 !important.
              - Nav toggle icon MUST be #1a1a2e.
              - Background is light (#f8fafc), text on light surfaces is #1a1a2e.
           2. In Dark Theme:
              - Header is #1a1a2e with #f9c74f logo text and #FFA500 crown icon.
              - Background is dark (#0f0f1a), text on dark surfaces is #f9c74f.
           3. Dark Background Sections (.wealth-sources, .source-details, etc.):
              - In BOTH light and dark themes, text inside dark containers is ALWAYS #f9c74f !important,
                with bold highlights in crisp #ffffff !important.
           4. Yellow Disclaimer Banner:
              - Background #ffeb3b with bold dark text #1a1a2e !important.
           ========================================================================== */

        /* --- 1. DARK MODE & DEFAULT DARK THEME STYLING --- */
        :root, html[data-theme="dark"], html:not([data-theme="light"]) {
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
        }

        /* Default Dark Theme Text: all text is #f9c74f on dark backgrounds */
        html:not([data-theme="light"]) body,
        html[data-theme="dark"] body {
            background-color: #0f0f1a !important;
            color: #f9c74f !important;
        }

        html:not([data-theme="light"]) header,
        html[data-theme="dark"] header {
            background-color: #1a1a2e !important;
            border-bottom: 1px solid rgba(249, 199, 79, 0.25) !important;
        }

        html:not([data-theme="light"]) .logo,
        html:not([data-theme="light"]) .logo span,
        html[data-theme="dark"] .logo,
        html[data-theme="dark"] .logo span {
            color: #f9c74f !important;
        }

        html:not([data-theme="light"]) .logo i,
        html:not([data-theme="light"]) .logo .fa-crown,
        html[data-theme="dark"] .logo i,
        html[data-theme="dark"] .logo .fa-crown {
            color: #FFA500 !important;
        }

        html:not([data-theme="light"]) .nav-toggle,
        html:not([data-theme="light"]) .nav-toggle i,
        html[data-theme="dark"] .nav-toggle,
        html[data-theme="dark"] .nav-toggle i {
            color: #f9c74f !important;
        }

        html:not([data-theme="light"]) p,
        html:not([data-theme="light"]) li,
        html:not([data-theme="light"]) td,
        html:not([data-theme="light"]) th,
        html:not([data-theme="light"]) h2,
        html:not([data-theme="light"]) h3,
        html:not([data-theme="light"]) h4,
        html:not([data-theme="light"]) h5,
        html:not([data-theme="light"]) h6,
        html:not([data-theme="light"]) span:not(.rank-badge):not(.up):not(.down):not(.profit):not(.loss),
        html:not([data-theme="light"]) a:not(.btn):not(.btn-primary):not(.nav-link),
        html:not([data-theme="light"]) .billionaire-card h3,
        html:not([data-theme="light"]) .billionaire-card p,
        html:not([data-theme="light"]) .billionaire-card span,
        html:not([data-theme="light"]) .article-card h3,
        html:not([data-theme="light"]) .article-card p,
        html:not([data-theme="light"]) .nav-card p,
        html:not([data-theme="light"]) footer p,
        html:not([data-theme="light"]) footer a,
        html:not([data-theme="light"]) footer .credit {
            color: #f9c74f !important;
        }

        /* Strong & Bold on dark backgrounds: Crisp bright white */
        html:not([data-theme="light"]) strong,
        html:not([data-theme="light"]) b,
        html[data-theme="dark"] strong,
        html[data-theme="dark"] b {
            color: #ffffff !important;
        }

        /* --- 2. LIGHT THEME CONFIGURATION --- */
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

        /* Light Theme Header: CRISP WHITE BACKGROUND WITH DARK LOGO TEXT */
        [data-theme="light"] header,
        html[data-theme="light"] header {
            background-color: #ffffff !important;
            border-bottom: 1px solid #e2e8f0 !important;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05) !important;
        }

        [data-theme="light"] .logo,
        [data-theme="light"] .logo span,
        html[data-theme="light"] .logo,
        html[data-theme="light"] .logo span {
            color: #1a1a2e !important;
            font-weight: 700 !important;
        }

        [data-theme="light"] .logo i,
        [data-theme="light"] .logo .fa-crown,
        html[data-theme="light"] .logo i,
        html[data-theme="light"] .logo .fa-crown {
            color: #FFA500 !important;
        }

        [data-theme="light"] .nav-toggle,
        [data-theme="light"] .nav-toggle i,
        html[data-theme="light"] .nav-toggle,
        html[data-theme="light"] .nav-toggle i {
            color: #1a1a2e !important;
        }

        [data-theme="light"] .market-status,
        html[data-theme="light"] .market-status {
            color: #475569 !important;
            background-color: #f1f5f9 !important;
            border-color: #cbd5e1 !important;
        }

        [data-theme="light"] .theme-toggle,
        html[data-theme="light"] .theme-toggle {
            color: #1a1a2e !important;
            background-color: #f1f5f9 !important;
            border-color: #cbd5e1 !important;
        }

        /* Light Theme Page Body and Light Containers */
        [data-theme="light"] body {
            background-color: #f8fafc !important;
            color: #1a1a2e !important;
        }

        [data-theme="light"] p:not(.wealth-sources *):not(.source-details *):not(.current-developments *):not(.historical-context *):not(.competitive-analysis *):not(.tesla-transformation *):not(.starlink-strategy *):not(.xai-race *):not(.challenges *):not(.historical-perspective *):not(.future-projections *):not(.net-worth-comparison *):not(.spend-game-section *):not(.insight-box *):not(#methodology-disclosure *):not(.profile-header *),
        [data-theme="light"] li:not(.wealth-sources *):not(.source-details *):not(.current-developments *):not(.historical-context *):not(.competitive-analysis *):not(.tesla-transformation *):not(.starlink-strategy *):not(.xai-race *):not(.challenges *):not(.historical-perspective *):not(.future-projections *):not(.net-worth-comparison *):not(.spend-game-section *):not(.insight-box *):not(#methodology-disclosure *):not(.profile-header *),
        [data-theme="light"] td:not(.wealth-sources *):not(.net-worth-comparison *),
        [data-theme="light"] .page-header p,
        [data-theme="light"] .faq-answer,
        [data-theme="light"] .contact-details p {
            color: #1a1a2e !important;
        }

        /* Light Theme Headings on Light Backgrounds */
        [data-theme="light"] h2:not(.wealth-sources *):not(.current-developments *):not(.historical-context *):not(.competitive-analysis *):not(.tesla-transformation *):not(.starlink-strategy *):not(.xai-race *):not(.challenges *):not(.historical-perspective *):not(.future-projections *):not(.net-worth-comparison *):not(.spend-game-section *):not(.profile-header *),
        [data-theme="light"] h3:not(.wealth-sources *):not(.source-details *):not(.current-developments *):not(.historical-context *):not(.competitive-analysis *):not(.tesla-transformation *):not(.starlink-strategy *):not(.xai-race *):not(.challenges *):not(.historical-perspective *):not(.future-projections *):not(.net-worth-comparison *):not(.spend-game-section *):not(.profile-header *),
        [data-theme="light"] h4:not(.wealth-sources *):not(.source-details *) {
            color: #1a1a2e !important;
        }

        [data-theme="light"] .billionaire-card,
        [data-theme="light"] .article-card,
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

        [data-theme="light"] .billionaire-card h3,
        [data-theme="light"] .billionaire-card p,
        [data-theme="light"] .article-card h3,
        [data-theme="light"] .article-card p,
        [data-theme="light"] .bio p,
        [data-theme="light"] .timeline li {
            color: #1a1a2e !important;
        }

        [data-theme="light"] footer {
            background-color: #ffffff !important;
            color: #1a1a2e !important;
            border-top: 1px solid #cbd5e1 !important;
        }
        [data-theme="light"] footer a {
            color: #1a1a2e !important;
        }
        [data-theme="light"] footer p,
        [data-theme="light"] footer .credit {
            color: #334155 !important;
        }

        /* --- 3. UNIVERSAL DARK-BACKGROUND CONTAINERS (APPLIES TO BOTH DARK & LIGHT THEMES) --- */
        /* Any section or container that has a dark background (#16213e, #1a1a2e, #0f0f1a, gradients)
           MUST ALWAYS have #f9c74f text in BOTH themes (WCAG AA 4.5:1+ contrast) */
        .card-bg,
        .card-bg *,
        .secondary,
        .secondary *,
        .header-bg,
        .header-bg *,
        [data-theme="dark"] .card-bg,
        [data-theme="dark"] .card-bg *,
        [data-theme="dark"] .secondary,
        [data-theme="dark"] .secondary *,
        [data-theme="dark"] .header-bg,
        [data-theme="dark"] .header-bg *,
        .wealth-sources,
        .wealth-sources *,
        .source-details,
        .source-details *,
        .current-developments,
        .current-developments *,
        .historical-context,
        .historical-context *,
        .competitive-analysis,
        .competitive-analysis *,
        .tesla-transformation,
        .tesla-transformation *,
        .starlink-strategy,
        .starlink-strategy *,
        .xai-race,
        .xai-race *,
        .challenges,
        .challenges *,
        .historical-perspective,
        .historical-perspective *,
        .future-projections,
        .future-projections *,
        .net-worth-comparison,
        .net-worth-comparison *,
        .spend-game-section,
        .spend-game-section *,
        .insight-box,
        .insight-box *,
        #methodology-disclosure,
        #methodology-disclosure *,
        .profile-header,
        .profile-header * {
            color: #f9c74f !important;
        }

        /* Strong tags inside dark-background containers */
        .card-bg strong,
        .card-bg b,
        .secondary strong,
        .secondary b,
        .header-bg strong,
        .header-bg b,
        .wealth-sources strong,
        .wealth-sources b,
        .source-details strong,
        .source-details b,
        .current-developments strong,
        .historical-context strong,
        .competitive-analysis strong,
        .net-worth-comparison strong,
        .spend-game-section strong,
        .insight-box strong {
            color: #ffffff !important;
        }

        /* Headings inside dark-background containers */
        .card-bg h1, .card-bg h2, .card-bg h3, .card-bg h4,
        .secondary h1, .secondary h2, .secondary h3, .secondary h4,
        .header-bg h1, .header-bg h2, .header-bg h3, .header-bg h4,
        .wealth-sources h2,
        .wealth-sources h3,
        .wealth-sources h4,
        .source-details h3,
        .source-details h4,
        .current-developments h2,
        .current-developments h3,
        .historical-context h2,
        .historical-context h3,
        .competitive-analysis h2,
        .competitive-analysis h3,
        .tesla-transformation h2,
        .tesla-transformation h3,
        .starlink-strategy h2,
        .starlink-strategy h3,
        .xai-race h2,
        .xai-race h3,
        .challenges h2,
        .challenges h3,
        .historical-perspective h2,
        .historical-perspective h3,
        .future-projections h2,
        .future-projections h3,
        .net-worth-comparison h2,
        .net-worth-comparison h3,
        .spend-game-section h2,
        .spend-game-section h3 {
            color: #f9c74f !important;
            border-color: #f9c74f !important;
        }

        /* List items inside dark containers */
        .wealth-sources ul,
        .wealth-sources ol,
        .wealth-sources li,
        .source-details ul,
        .source-details ol,
        .source-details li,
        .historical-context ul,
        .historical-context li,
        .challenges ul,
        .challenges li,
        .future-projections ul,
        .future-projections li {
            color: #f9c74f !important;
        }

        /* Table elements inside dark containers */
        .wealth-sources table,
        .wealth-sources td,
        .wealth-sources th,
        .net-worth-comparison table,
        .net-worth-comparison td,
        .net-worth-comparison th {
            color: #f9c74f !important;
            border-color: rgba(249, 199, 79, 0.4) !important;
        }

        /* --- 4. CROWN AND MAIN H1 HIGHLIGHT (#FFA500) --- */
        h1, .page-header h1, .game-hero h1,
        [data-theme="light"] h1, [data-theme="light"] .page-header h1, [data-theme="light"] .game-hero h1 {
            color: #FFA500 !important;
        }
        .crown-animation {
            color: #FFA500 !important;
        }
        [data-theme="light"] .net-worth {
            color: #FFA500 !important;
        }

        /* --- 5. GAIN / LOSS & DISCLAIMER BANNER --- */
        .up, .profit, .card-flash-gain {
            color: #4ade80 !important;
        }
        .down, .loss, .card-flash-loss {
            color: #f87171 !important;
        }
        .disclaimer-banner {
            background-color: #ffeb3b !important;
            color: #1a1a2e !important;
            font-weight: 700;
        }
        .disclaimer-banner p, .disclaimer-banner strong, .disclaimer-banner span {
            color: #1a1a2e !important;
            font-weight: 700;
        }
        [data-theme="light"] .disclaimer-banner {
            background-color: #fef08a !important;
            color: #1a1a2e !important;
            border-bottom: 1px solid #eab308;
        }
"""

def update_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find the existing contrast block and remove it
    start_marker = "/* ==========================================================================\n           BULLETPROOF HIGH-CONTRAST READABILITY & CONTRAST ENFORCEMENT"
    end_marker = "</style>"
    
    if start_marker in content and end_marker in content:
        start_idx = content.find(start_marker)
        end_idx = content.rfind(end_marker)
        content = content[:start_idx] + MASTER_CONTRAST_CSS + "\n    " + content[end_idx:]
    elif end_marker in content:
        end_idx = content.rfind(end_marker)
        content = content[:end_idx] + MASTER_CONTRAST_CSS + "\n    " + content[end_idx:]
    else:
        return False

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    return True

def main():
    root_dir = '/app/applet/public/live-site'
    html_files = glob.glob(os.path.join(root_dir, '**', '*.html'), recursive=True)
    print(f"Found {len(html_files)} HTML files to update.")
    
    count = 0
    for hf in sorted(html_files):
        if update_file(hf):
            count += 1
            print(f"Updated: {os.path.relpath(hf, root_dir)}")
            
    print(f"Successfully updated {count} files with bulletproof contrast CSS!")

    # Repackage the production zip
    zip_dest = '/app/applet/public/Billionaire-Watch-SEO-Optimized.zip'
    print(f"Creating updated production zip at {zip_dest}...")
    with zipfile.ZipFile(zip_dest, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(root_dir):
            for file in files:
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, root_dir)
                zipf.write(file_path, arcname)
    print(f"Zip created successfully! Size: {os.path.getsize(zip_dest)} bytes")

if __name__ == '__main__':
    main()
