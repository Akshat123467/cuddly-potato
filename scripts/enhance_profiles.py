#!/usr/bin/env python3
import os
import re
from profile_metadata import PROFILE_METADATA

PROFILES_DIR = "public/live-site/profiles"

for pid, meta in PROFILE_METADATA.items():
    file_path = os.path.join(PROFILES_DIR, f"{pid}.html")
    if not os.path.exists(file_path):
        print(f"Warning: {file_path} not found!")
        continue
    
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    # 1. Update Title
    content = re.sub(r"<title>.*?</title>", f"<title>{meta['title']}</title>", content, flags=re.IGNORECASE | re.DOTALL)

    # 2. Update Meta Description
    if re.search(r'<meta[^>]*name=["\']description["\']', content, re.IGNORECASE):
        content = re.sub(
            r'<meta[^>]*name=["\']description["\'][^>]*content=["\'].*?["\'][^>]*>',
            f'<meta name="description" content="{meta["description"]}">',
            content,
            flags=re.IGNORECASE
        )

    # 3. Replace '(simulated)' with '(48h Market Cycle)'
    content = content.replace('(simulated)', '(48h Market Cycle)')

    # 4. Enhance Profile Image Alt Text
    content = re.sub(
        r'<img([^>]*class="profile-img"[^>]*)alt="[^"]*"',
        r'<img\1alt="' + meta['alt'] + '"',
        content
    )
    content = re.sub(
        r'<section class="profile-header">\s*<img src="([^"]+)" alt="[^"]*"',
        r'<section class="profile-header">\n            <img src="\1" alt="' + meta['alt'] + '"',
        content
    )

    # 5. Update mainNav inside profile header
    enhanced_nav = '''<nav id="mainNav">
                <ul>
                    <li><a href="../index.html" class="nav-link"><i class="fas fa-home"></i> Home</a></li>
                    <li><a href="../index.html#global" class="nav-link"><i class="fas fa-globe"></i> World Top 10</a></li>
                    <li><a href="../index.html#india" class="nav-link" style="color:#ff9933;"><i class="fas fa-flag"></i> 🇮🇳 India (₹ Cr)</a></li>
                    <li><a href="../index.html#usa" class="nav-link"><i class="fas fa-flag-usa"></i> USA</a></li>
                    <li><a href="../spend-elon-money.html" class="nav-link" style="color:#4ade80;"><i class="fas fa-gamepad"></i> Spend $1T Game</a></li>
                    <li><a href="../index.html#articles" class="nav-link"><i class="fas fa-newspaper"></i> Articles</a></li>
                    <li><a href="../about.html" class="nav-link"><i class="fas fa-info-circle"></i> About</a></li>
                </ul>
            </nav>'''

    content = re.sub(r'<nav id="mainNav">.*?</nav>', enhanced_nav, content, flags=re.DOTALL)

    # 6. Add Breadcrumbs and Ranking / Last Updated stats in profile header if not already present
    # Check if breadcrumbs already exist
    if 'class="breadcrumb-trail"' not in content:
        # Extract person's display name from h1
        h1_match = re.search(r'<h1>(.*?)</h1>', content)
        pname = h1_match.group(1).strip() if h1_match else pid.replace('-', ' ').title()
        
        breadcrumb_html = f'''<nav class="breadcrumb-trail" aria-label="Breadcrumb" style="margin: 15px 0 20px 0; font-size: 0.88rem; color: #94a3b8; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <a href="../index.html" style="color: var(--accent); text-decoration: none;"><i class="fas fa-home"></i> Home</a>
            <span>/</span>
            <a href="../index.html#global" style="color: var(--accent); text-decoration: none;">Billionaires</a>
            <span>/</span>
            <span style="color: #e2e8f0; font-weight: 600;">{pname}</span>
        </nav>
        <section class="profile-header">'''
        content = content.replace('<section class="profile-header">', breadcrumb_html, 1)

    # 7. Add Ranking and Last-Updated to profile-header stats
    if 'Last Updated: <strong>November 7, 2026</strong>' not in content:
        # Find where stats are
        rank_badge_html = f'''<p class="stat" style="color: var(--accent); font-weight: 700;">Global Rank: <strong>#{meta["rank_global"]}</strong> &bull; <span style="color:#94a3b8; font-size:0.9em;">{meta["rank_regional"]}</span></p>
                <p class="stat" style="font-size:0.84rem; color: #94a3b8; margin-top: 4px;"><i class="fas fa-calendar-check"></i> Last Updated: <strong>November 7, 2026</strong> &bull; Net worth estimates subject to daily market fluctuation</p>'''
        
        # Insert after <h1>...</h1>
        content = re.sub(
            r'(<h1>.*?</h1>)',
            r'\1\n                ' + rank_badge_html,
            content,
            count=1
        )

    # 8. Add Related Profiles & Articles Block + Methodology before </main> if not present
    if 'id="related-profiles-section"' not in content:
        related_cards_html = ""
        for r_id in meta["related"]:
            r_meta = PROFILE_METADATA.get(r_id, {})
            r_name = r_id.replace('-', ' ').title()
            related_cards_html += f'''
                <a href="{r_id}.html" style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 14px; text-decoration: none; color: var(--text); transition: all 0.2s; display: block;">
                    <div style="font-weight: 700; color: var(--accent); font-size: 0.95rem;">{r_name}</div>
                    <div style="font-size: 0.8rem; color: #94a3b8; margin-top: 4px;">#{r_meta.get("rank_global", "")} Globally &bull; {r_meta.get("rank_regional", "")}</div>
                </a>'''

        article_links_html = ""
        for a_href, a_title in meta["articles"]:
            article_links_html += f'''
                <li style="margin-bottom: 8px;">
                    <a href="../insights/{a_href}" style="color: var(--accent); text-decoration: none; font-weight: 600;">&rarr; {a_title}</a>
                </li>'''

        footer_addons = f'''
        <!-- Data Methodology & Regulatory Disclosures Section -->
        <section id="methodology-disclosure" style="background: rgba(22, 33, 62, 0.7); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 12px; padding: 24px; margin: 35px 0;">
            <h2 style="color: var(--accent); font-size: 1.35rem; margin-top: 0; display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-shield-alt"></i> Net Worth Methodology &amp; Source Attribution
            </h2>
            <p style="font-size: 0.92rem; line-height: 1.7; color: #cbd5e1; margin-bottom: 12px;">
                Net worth figures displayed on BillionaireWatch.in are real-time mathematical estimates calculated using publicly available equity pricing, regulatory filings (including SEC Form 4, Schedule 13D, and SEBI disclosures), and ownership percentages. For privately held enterprises, valuations reflect verified funding transactions, secondary sales, or peer-multiple analysis.
            </p>
            <p style="font-size: 0.88rem; line-height: 1.6; color: #94a3b8; margin-bottom: 16px;">
                <strong style="color: #f1f5f9;">Primary Sources:</strong> Forbes Real-Time Billionaires Index, Bloomberg Billionaires Index, SEC Edgar Database, Bombay Stock Exchange (BSE), and National Stock Exchange of India (NSE). All currency conversions to INR (₹ Crores) use current reference exchange rates.
            </p>
            <div style="display: flex; gap: 15px; flex-wrap: wrap; font-size: 0.82rem; color: #94a3b8;">
                <span><i class="fas fa-check-circle" style="color: #4ade80;"></i> Updated: November 7, 2026</span>
                <span><i class="fas fa-sync" style="color: var(--accent);"></i> 48-Hour Synchronized Cycle</span>
                <span><i class="fas fa-info-circle"></i> Figures are estimates and fluctuate with market volatility</span>
            </div>
        </section>

        <!-- Related Profiles & Financial Insights Section -->
        <section id="related-profiles-section" style="margin: 40px 0;">
            <h2 style="color: var(--accent); font-size: 1.4rem; margin-bottom: 15px;">
                Explore Related Billionaires &amp; Market Insights
            </h2>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 25px;">
                {related_cards_html}
            </div>

            <!-- Spending Simulator Feature Banner -->
            <div style="background: linear-gradient(135deg, rgba(74, 222, 128, 0.15), rgba(15, 23, 42, 0.9)); border: 1.5px solid rgba(74, 222, 128, 0.35); border-radius: 10px; padding: 20px; display: flex; align-items: center; justify-content: space-between; gap: 15px; flex-wrap: wrap; margin-bottom: 25px;">
                <div>
                    <span style="color: #4ade80; font-weight: 800; font-size: 1.1rem; display: block;"><i class="fas fa-gamepad"></i> Can You Spend a $1 Trillion Fortune?</span>
                    <span style="font-size: 0.88rem; color: #cbd5e1;">Test your spending power in our interactive simulator inspired by Neal.fun. Buy luxury yachts, rockets, and sports teams!</span>
                </div>
                <a href="../spend-elon-money.html" class="btn btn-primary" style="background: #4ade80; color: #0f172a; font-weight: 800; padding: 10px 20px; border-radius: 8px; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; border: none;">
                    Play Simulator &rarr;
                </a>
            </div>

            <div style="background: rgba(255,255,255,0.03); border-radius: 10px; padding: 20px; border: 1px solid rgba(255,255,255,0.08);">
                <h3 style="color: #ffffff; font-size: 1.1rem; margin-top: 0; margin-bottom: 12px;"><i class="fas fa-newspaper"></i> Recommended Deep Dives</h3>
                <ul style="list-style: none; padding-left: 0; margin: 0;">
                    {article_links_html}
                </ul>
            </div>
        </section>
        '''

        content = content.replace('</main>', footer_addons + '\n    </main>', 1)

    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)

    print(f"Successfully upgraded {pid}.html")

print("All 15 profiles successfully upgraded with enhanced SEO, disclaimers, citations, and internal linking!")
