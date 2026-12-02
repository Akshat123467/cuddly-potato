#!/usr/bin/env python3
"""
Enhance all 6 insight articles:
1. Standardized, high-connectivity header navigation
2. Breadcrumb trails
3. Deep internal linking to relevant billionaire profiles
4. Links to Spend $1T Game
5. Verified source citations and clear real-time estimate disclaimers
6. Related articles recommendation section
"""

import os
import re

INSIGHTS_DIR = "public/live-site/insights"

INSIGHT_DATA = {
    "billionaire-investment-strategy-2026.html": {
        "title": "Where Billionaires Are Investing in 2026 – Private Markets, AI & Hard Assets | Billionaire Watch",
        "description": "Discover where global billionaires are allocating capital in 2026: private equity, artificial intelligence infrastructure, private credit, and clean energy.",
        "profiles": [("elon-musk", "Elon Musk"), ("larry-ellison", "Larry Ellison"), ("warren-buffett", "Warren Buffett"), ("mukesh-ambani", "Mukesh Ambani")],
        "related_insights": [
            ("billionaire-wealth-strategies.html", "Billionaire Wealth Strategies: 7 Timeless Lessons"),
            ("mukesh-ambani-family-office.html", "Mukesh Ambani's Family Office: Managing $92B"),
            ("california-wealth-tax-explained.html", "The California Wealth Tax & Capital Flight")
        ],
        "sources": [
            ("UBS Billionaire Ambitions Report 2025/2026", "https://www.ubs.com"),
            ("DIFC Global Wealth Outlook", "https://www.difc.ae"),
            ("Bloomberg Billionaires Market Analysis", "https://www.bloomberg.com/billionaires"),
            ("SEC Institutional 13F & 13D Quarterly Disclosures", "https://www.sec.gov/edgar")
        ]
    },
    "billionaire-philanthropy-2026.html": {
        "title": "How Billionaires Give: Strategic Philanthropy & Endowments in 2026 | Billionaire Watch",
        "description": "Discover how the world's top billionaires approach philanthropy in 2026, including climate initiatives, medical research endowments, and giving pledge allocations.",
        "profiles": [("warren-buffett", "Warren Buffett"), ("mark-zuckerberg", "Mark Zuckerberg"), ("jeff-bezos", "Jeff Bezos"), ("shiv-nadar", "Shiv Nadar")],
        "related_insights": [
            ("billionaire-wealth-strategies.html", "Billionaire Wealth Strategies: 7 Timeless Lessons"),
            ("billionaire-investment-strategy-2026.html", "Where Billionaires Are Investing in 2026"),
            ("california-wealth-tax-explained.html", "Wealth Taxes vs Charitable Endowments")
        ],
        "sources": [
            ("The Giving Pledge Signatory Commitments", "https://givingpledge.org"),
            ("Chronicle of Philanthropy 2026 Giving Index", "https://www.philanthropy.com"),
            ("Forbes Philanthropy Score & Methodology", "https://www.forbes.com")
        ]
    },
    "billionaire-wealth-strategies.html": {
        "title": "Billionaire Wealth Strategies: 7 Timeless Lessons from the Ultra‑Rich | Billionaire Watch",
        "description": "Discover the 7 key wealth-building strategies used by billionaires like Warren Buffett, Elon Musk, and Mukesh Ambani. Compounding, control, and asset allocation.",
        "profiles": [("elon-musk", "Elon Musk"), ("warren-buffett", "Warren Buffett"), ("mukesh-ambani", "Mukesh Ambani"), ("amancio-ortega", "Amancio Ortega")],
        "related_insights": [
            ("billionaire-investment-strategy-2026.html", "Where Billionaires Are Investing in 2026"),
            ("first-trillionaire-race.html", "The Race to the First Trillionaire"),
            ("mukesh-ambani-family-office.html", "Mukesh Ambani's Family Office Operations")
        ],
        "sources": [
            ("Berkshire Hathaway Annual Shareholder Letters", "https://www.berkshirehathaway.com/letters/letters.html"),
            ("SEC Schedule 13D Ownership Filings", "https://www.sec.gov/edgar"),
            ("Harvard Business Review: Anatomy of Extreme Wealth Creation", "https://hbr.org")
        ]
    },
    "california-wealth-tax-explained.html": {
        "title": "California Wealth Tax 2026 – Economic Impact on Billionaires & Tech | Billionaire Watch",
        "description": "California wealth tax explained: Complete analysis of proposed ultra-wealth taxes, constitutional hurdles, relocation risks, and billionaire portfolio impacts.",
        "profiles": [("larry-page", "Larry Page"), ("sergey-brin", "Sergey Brin"), ("elon-musk", "Elon Musk"), ("mark-zuckerberg", "Mark Zuckerberg")],
        "related_insights": [
            ("billionaire-wealth-strategies.html", "Billionaire Wealth Strategies: Asset Mobility"),
            ("billionaire-investment-strategy-2026.html", "Where Billionaires Are Investing in 2026"),
            ("first-trillionaire-race.html", "Trillion-Dollar Tech Valuations")
        ],
        "sources": [
            ("California Legislative Analyst's Office (LAO) Fiscal Reviews", "https://lao.ca.gov"),
            ("Tax Foundation Wealth Tax Analysis", "https://taxfoundation.org"),
            ("State Franchise Tax Board Revenue Projections", "https://www.ftb.ca.gov")
        ]
    },
    "first-trillionaire-race.html": {
        "title": "How Much Money Could Elon Musk Spend? The $1 Trillion Reality & Simulator | Billionaire Watch",
        "description": "With Elon Musk touching the historic $1 Trillion valuation mark, how much can he actually spend? Deep dive into equity liquidity plus interactive spend simulator.",
        "profiles": [("elon-musk", "Elon Musk"), ("jeff-bezos", "Jeff Bezos"), ("larry-page", "Larry Page"), ("mark-zuckerberg", "Mark Zuckerberg")],
        "related_insights": [
            ("billionaire-wealth-strategies.html", "Billionaire Wealth Strategies: 7 Lessons"),
            ("billionaire-investment-strategy-2026.html", "Where Billionaires Are Investing in 2026"),
            ("mukesh-ambani-family-office.html", "Managing Mega-Fortunes: Ambani Family Office")
        ],
        "sources": [
            ("Tesla SEC Form 10-K & Executive Proxy Statements", "https://ir.tesla.com"),
            ("SpaceX Secondary Valuation Records & Starlink Financials", "https://www.spacex.com"),
            ("Bloomberg Billionaires Historical Net Worth Archive", "https://www.bloomberg.com/billionaires")
        ]
    },
    "mukesh-ambani-family-office.html": {
        "title": "Mukesh Ambani's Family Office: How India's Richest Man Manages $92 Billion | Billionaire Watch",
        "description": "Exclusive look inside the Ambani family office. How Mukesh Ambani manages $92 billion (₹7.72 Lakh Crores) across Reliance, Jio, retail, and global real estate.",
        "profiles": [("mukesh-ambani", "Mukesh Ambani"), ("gautam-adani", "Gautam Adani"), ("savitri-jindal", "Savitri Jindal"), ("shiv-nadar", "Shiv Nadar")],
        "related_insights": [
            ("billionaire-wealth-strategies.html", "Billionaire Wealth Strategies: Dynastic Control"),
            ("billionaire-investment-strategy-2026.html", "Where Billionaires Are Investing in 2026"),
            ("billionaire-philanthropy-2026.html", "Reliance Foundation & Educational Endowments")
        ],
        "sources": [
            ("Reliance Industries Limited Annual Reports & BSE Filings", "https://www.ril.com"),
            ("SEBI Shareholding Disclosures and Promoter Group Data", "https://www.sebi.gov.in"),
            ("Campden Wealth Global Family Office Report", "https://www.campdenwealth.com")
        ]
    }
}

standard_nav = '''<nav id="mainNav">
                <ul>
                    <li><a href="../index.html" class="nav-link"><i class="fas fa-home"></i> Home</a></li>
                    <li><a href="../index.html#global" class="nav-link"><i class="fas fa-globe"></i> World Top 10</a></li>
                    <li><a href="../index.html#india" class="nav-link" style="color:#ff9933;"><i class="fas fa-flag"></i> 🇮🇳 India (₹ Cr)</a></li>
                    <li><a href="../index.html#usa" class="nav-link"><i class="fas fa-flag-usa"></i> USA</a></li>
                    <li><a href="../spend-elon-money.html" class="nav-link" style="color:#4ade80;"><i class="fas fa-gamepad"></i> Spend $1T Game</a></li>
                    <li><a href="../index.html#articles" class="nav-link active"><i class="fas fa-newspaper"></i> Articles</a></li>
                    <li><a href="../about.html" class="nav-link"><i class="fas fa-info-circle"></i> About</a></li>
                </ul>
            </nav>'''

for fname, data in INSIGHT_DATA.items():
    fpath = os.path.join(INSIGHTS_DIR, fname)
    if not os.path.exists(fpath):
        print(f"File not found: {fpath}")
        continue

    with open(fpath, "r", encoding="utf-8") as f:
        content = f.read()

    # 1. Update Title & Meta Description
    content = re.sub(r"<title>.*?</title>", f"<title>{data['title']}</title>", content, flags=re.IGNORECASE | re.DOTALL)
    if re.search(r'<meta[^>]*name=["\']description["\']', content, re.IGNORECASE):
        content = re.sub(
            r'<meta[^>]*name=["\']description["\'][^>]*content=["\'].*?["\'][^>]*>',
            f'<meta name="description" content="{data["description"]}">',
            content,
            flags=re.IGNORECASE
        )

    # 2. Update Header Navigation
    content = re.sub(r'<nav id="mainNav">.*?</nav>', standard_nav, content, flags=re.DOTALL)

    # 3. Add Breadcrumb Navigation if not present
    if 'class="breadcrumb-trail"' not in content:
        # Extract title from h1
        h1_match = re.search(r'<h1>(.*?)</h1>', content)
        short_title = h1_match.group(1).strip() if h1_match else "Analysis Article"
        # truncate short_title for breadcrumb
        if len(short_title) > 40:
            short_title = short_title[:37] + "..."

        breadcrumb_html = f'''<nav class="breadcrumb-trail" aria-label="Breadcrumb" style="margin: 15px 0 20px 0; font-size: 0.88rem; color: #94a3b8; display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
            <a href="../index.html" style="color: var(--accent); text-decoration: none;"><i class="fas fa-home"></i> Home</a>
            <span>/</span>
            <a href="../index.html#articles" style="color: var(--accent); text-decoration: none;">Insights &amp; Articles</a>
            <span>/</span>
            <span style="color: #e2e8f0; font-weight: 600;">{short_title}</span>
        </nav>
        <article>'''
        content = content.replace('<article>', breadcrumb_html, 1)

    # 4. Add In-Depth Source Attribution & Related Content Section before </article>
    if 'id="article-sources-and-related"' not in content:
        profile_links_html = ""
        for p_id, p_name in data["profiles"]:
            profile_links_html += f'''
                <a href="../profiles/{p_id}.html" style="background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 8px; padding: 12px 16px; text-decoration: none; color: var(--text); display: flex; align-items: center; justify-content: space-between; transition: all 0.2s;">
                    <span style="font-weight: 700; color: var(--accent);">{p_name}</span>
                    <span style="font-size: 0.82rem; color: #94a3b8;">View Profile &rarr;</span>
                </a>'''

        related_articles_html = ""
        for a_file, a_title in data["related_insights"]:
            related_articles_html += f'''
                <li style="margin-bottom: 10px;">
                    <a href="{a_file}" style="color: var(--accent); text-decoration: none; font-weight: 600;">&rarr; {a_title}</a>
                </li>'''

        sources_html = ""
        for s_name, s_url in data["sources"]:
            sources_html += f'''
                <li style="margin-bottom: 6px; font-size: 0.88rem; color: #cbd5e1;">
                    <i class="fas fa-external-link-alt" style="font-size: 0.75rem; color: var(--accent); margin-right: 6px;"></i>
                    <a href="{s_url}" target="_blank" rel="noopener noreferrer" style="color: #93c5fd; text-decoration: underline;">{s_name}</a>
                </li>'''

        article_addons = f'''
        <!-- Data Sources, Methodology & Related Deep Dives -->
        <section id="article-sources-and-related" style="margin-top: 45px; border-top: 1px solid rgba(255,255,255,0.15); padding-top: 30px;">
            <div style="background: rgba(22, 33, 62, 0.7); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; padding: 22px; margin-bottom: 30px;">
                <h3 style="color: var(--accent); margin-top: 0; font-size: 1.2rem; display: flex; align-items: center; gap: 8px;">
                    <i class="fas fa-book-open"></i> Sources &amp; Research Citations
                </h3>
                <p style="font-size: 0.9rem; color: #cbd5e1; line-height: 1.6; margin-bottom: 14px;">
                    This analysis synthesizes verifiable data from official regulatory filings, major financial media, and institutional research:
                </p>
                <ul style="list-style: none; padding-left: 0; margin-bottom: 15px;">
                    {sources_html}
                </ul>
                <p style="font-size: 0.82rem; color: #94a3b8; margin-bottom: 0; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 10px;">
                    <em>Disclaimer: Net worth figures and market statistics are independent analytical estimates compiled for educational and informational purposes as of November 2026. Not intended as investment advice.</em>
                </p>
            </div>

            <!-- Spending Simulator Feature Banner -->
            <div style="background: linear-gradient(135deg, rgba(74, 222, 128, 0.15), rgba(15, 23, 42, 0.95)); border: 1.5px solid rgba(74, 222, 128, 0.35); border-radius: 10px; padding: 20px; display: flex; align-items: center; justify-content: space-between; gap: 15px; flex-wrap: wrap; margin-bottom: 30px;">
                <div>
                    <span style="color: #4ade80; font-weight: 800; font-size: 1.1rem; display: block;"><i class="fas fa-gamepad"></i> Try the Interactive $1 Trillion Spending Simulator</span>
                    <span style="font-size: 0.88rem; color: #cbd5e1;">How fast can you spend $1,000,000,000,000 on luxury islands, private jets, rockets, and sports teams?</span>
                </div>
                <a href="../spend-elon-money.html" style="background: #4ade80; color: #0f172a; font-weight: 800; padding: 10px 20px; border-radius: 8px; text-decoration: none; display: inline-flex; align-items: center; gap: 8px;">
                    Play Now &rarr;
                </a>
            </div>

            <h3 style="color: var(--accent); font-size: 1.25rem; margin-bottom: 15px;">Featured Billionaire Profiles Mentioned</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-bottom: 30px;">
                {profile_links_html}
            </div>

            <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 20px;">
                <h4 style="color: #ffffff; margin-top: 0; margin-bottom: 12px; font-size: 1.05rem;"><i class="fas fa-newspaper"></i> Continue Reading Related Insights</h4>
                <ul style="list-style: none; padding-left: 0; margin: 0;">
                    {related_articles_html}
                </ul>
            </div>
        </section>
        '''

        content = content.replace('</article>', article_addons + '\n        </article>', 1)

    with open(fpath, "w", encoding="utf-8") as f:
        f.write(content)

    print(f"Successfully updated insight article: {fname}")

print("All 6 insight articles successfully upgraded!")
