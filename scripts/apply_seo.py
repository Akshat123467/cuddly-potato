import os, glob, re

site_dir = "public/live-site"

profile_meta = {
    "elon-musk.html": {
        "name": "Elon Musk",
        "title": "Elon Musk Net Worth 2026: Real-Time Wealth, Tesla & SpaceX | BillionaireWatch.in",
        "desc": "Track Elon Musk's net worth in 2026 ($852 Billion / ₹70.8 Lakh Crores). Comprehensive breakdown of Tesla shares, SpaceX equity, xAI valuation, and real-time portfolio data.",
        "worth": "852000000000",
        "worth_display": "$852 B",
        "inr_display": "₹70.8 Lakh Cr",
        "companies": "Tesla, SpaceX, xAI, Neuralink, The Boring Company, X (Twitter)"
    },
    "larry-page.html": {
        "name": "Larry Page",
        "title": "Larry Page Net Worth 2026: Alphabet, Google Shares & Assets | BillionaireWatch.in",
        "desc": "Track Larry Page's net worth in 2026 ($256.9 Billion / ₹21.3 Lakh Crores). Detailed analysis of Alphabet Class B and C holdings, AI investments, and tech wealth.",
        "worth": "256900000000",
        "worth_display": "$256.9 B",
        "inr_display": "₹21.3 Lakh Cr",
        "companies": "Alphabet (Google), Planetary Ventures"
    },
    "larry-ellison.html": {
        "name": "Larry Ellison",
        "title": "Larry Ellison Net Worth 2026: Oracle Stock, Cloud AI & Real Estate | BillionaireWatch.in",
        "desc": "Track Larry Ellison's net worth in 2026 ($245 Billion / ₹20.3 Lakh Crores). Comprehensive breakdown of Oracle Corporation equity, cloud infrastructure boom, and Lanai estate.",
        "worth": "245000000000",
        "worth_display": "$245 B",
        "inr_display": "₹20.3 Lakh Cr",
        "companies": "Oracle Corporation, Tesla, Lanai Island"
    },
    "jeff-bezos.html": {
        "name": "Jeff Bezos",
        "title": "Jeff Bezos Net Worth 2026: Amazon Stock, Blue Origin & Portfolio | BillionaireWatch.in",
        "desc": "Track Jeff Bezos's net worth in 2026 ($242.4 Billion / ₹20.1 Lakh Crores). Analysis of Amazon holdings, Blue Origin funding, Bezos Expeditions, and media ventures.",
        "worth": "242400000000",
        "worth_display": "$242.4 B",
        "inr_display": "₹20.1 Lakh Cr",
        "companies": "Amazon, Blue Origin, The Washington Post, Bezos Expeditions"
    },
    "mark-zuckerberg.html": {
        "name": "Mark Zuckerberg",
        "title": "Mark Zuckerberg Net Worth 2026: Meta Platforms, AI & VR Assets | BillionaireWatch.in",
        "desc": "Track Mark Zuckerberg's net worth in 2026 ($218 Billion / ₹18.1 Lakh Crores). Real-time analysis of Meta Platforms equity, open-source AI models, and Chan Zuckerberg Initiative.",
        "worth": "218000000000",
        "worth_display": "$218 B",
        "inr_display": "₹18.1 Lakh Cr",
        "companies": "Meta Platforms (Facebook, Instagram, WhatsApp), Chan Zuckerberg Initiative"
    },
    "bernard-arnault.html": {
        "name": "Bernard Arnault",
        "title": "Bernard Arnault Net Worth 2026: LVMH Luxury Empire & Holdings | BillionaireWatch.in",
        "desc": "Track Bernard Arnault & family's net worth in 2026 ($182 Billion / ₹15.1 Lakh Crores). Complete analysis of LVMH Moët Hennessy Louis Vuitton luxury brand valuation.",
        "worth": "182000000000",
        "worth_display": "$182 B",
        "inr_display": "₹15.1 Lakh Cr",
        "companies": "LVMH, Christian Dior, Agache SE"
    },
    "warren-buffett.html": {
        "name": "Warren Buffett",
        "title": "Warren Buffett Net Worth 2026: Berkshire Hathaway & Portfolio | BillionaireWatch.in",
        "desc": "Track Warren Buffett's net worth in 2026 ($145 Billion / ₹12.0 Lakh Crores). Comprehensive breakdown of Berkshire Hathaway Class A holdings, Apple position, and cash reserves.",
        "worth": "145000000000",
        "worth_display": "$145 B",
        "inr_display": "₹12.0 Lakh Cr",
        "companies": "Berkshire Hathaway"
    },
    "steve-ballmer.html": {
        "name": "Steve Ballmer",
        "title": "Steve Ballmer Net Worth 2026: Microsoft Equity & LA Clippers | BillionaireWatch.in",
        "desc": "Track Steve Ballmer's net worth in 2026 ($138 Billion / ₹11.4 Lakh Crores). Analysis of Microsoft dividend streams, enterprise cloud surge, and Intuit Dome arena investments.",
        "worth": "138000000000",
        "worth_display": "$138 B",
        "inr_display": "₹11.4 Lakh Cr",
        "companies": "Microsoft, Los Angeles Clippers, Ballmer Group"
    },
    "sergey-brin.html": {
        "name": "Sergey Brin",
        "title": "Sergey Brin Net Worth 2026: Alphabet Shares, AI Ventures & Wealth | BillionaireWatch.in",
        "desc": "Track Sergey Brin's net worth in 2026 ($245.5 Billion / ₹20.4 Lakh Crores). Overview of Google / Alphabet voting shares, LTA Research airships, and philanthropic endeavors.",
        "worth": "245500000000",
        "worth_display": "$245.5 B",
        "inr_display": "₹20.4 Lakh Cr",
        "companies": "Alphabet (Google), LTA Research"
    },
    "amancio-ortega.html": {
        "name": "Amancio Ortega",
        "title": "Amancio Ortega Net Worth 2026: Inditex, Zara & Real Estate Empire | BillionaireWatch.in",
        "desc": "Track Amancio Ortega's net worth in 2026 ($125 Billion / ₹10.4 Lakh Crores). In-depth analysis of Inditex / Zara retail equity and global Pontegadea real estate holdings.",
        "worth": "125000000000",
        "worth_display": "$125 B",
        "inr_display": "₹10.4 Lakh Cr",
        "companies": "Inditex (Zara, Massimo Dutti), Pontegadea Inversiones"
    },
    "mukesh-ambani.html": {
        "name": "Mukesh Ambani",
        "title": "Mukesh Ambani Net Worth 2026: Reliance, Jio & Wealth in Rupees | BillionaireWatch.in",
        "desc": "Track Mukesh Ambani's net worth in 2026 ($92.5 Billion / ₹8.0 Lakh Crores). Complete analysis of Reliance Industries, Jio 5G, Retail growth, and green energy investments.",
        "worth": "92500000000",
        "worth_display": "$92.5 B",
        "inr_display": "₹8.0 Lakh Cr",
        "companies": "Reliance Industries, Jio Platforms, Reliance Retail"
    },
    "gautam-adani.html": {
        "name": "Gautam Adani",
        "title": "Gautam Adani Net Worth 2026: Adani Group, Ports & Green Energy | BillionaireWatch.in",
        "desc": "Track Gautam Adani's net worth in 2026 ($56.3 Billion / ₹4.7 Lakh Crores). Breakdown of Adani Enterprises, Adani Ports, Green Energy generation, and infrastructure assets.",
        "worth": "56300000000",
        "worth_display": "$56.3 B",
        "inr_display": "₹4.7 Lakh Cr",
        "companies": "Adani Enterprises, Adani Ports, Adani Green Energy"
    },
    "savitri-jindal.html": {
        "name": "Savitri Jindal",
        "title": "Savitri Jindal Net Worth 2026: OP Jindal Group & Richest Woman in India | BillionaireWatch.in",
        "desc": "Track Savitri Jindal & family's net worth in 2026 ($41.5 Billion / ₹3.4 Lakh Crores). Insights into India's richest woman, JSW Steel, Jindal Power, and infrastructure empire.",
        "worth": "41500000000",
        "worth_display": "$41.5 B",
        "inr_display": "₹3.4 Lakh Cr",
        "companies": "O.P. Jindal Group, JSW Steel, Jindal Power"
    },
    "shiv-nadar.html": {
        "name": "Shiv Nadar",
        "title": "Shiv Nadar Net Worth 2026: HCL Technologies, Philanthropy & Wealth | BillionaireWatch.in",
        "desc": "Track Shiv Nadar's net worth in 2026 ($38.2 Billion / ₹3.2 Lakh Crores). Detailed examination of HCL Technologies equity, IT services expansion, and Shiv Nadar Foundation.",
        "worth": "38200000000",
        "worth_display": "$38.2 B",
        "inr_display": "₹3.2 Lakh Cr",
        "companies": "HCL Technologies, Shiv Nadar Foundation"
    },
    "dilip-shanghvi.html": {
        "name": "Dilip Shanghvi",
        "title": "Dilip Shanghvi Net Worth 2026: Sun Pharma & Healthcare Wealth | BillionaireWatch.in",
        "desc": "Track Dilip Shanghvi's net worth in 2026 ($28.4 Billion / ₹2.35 Lakh Crores). Complete analysis of Sun Pharmaceutical Industries, specialty medicines, and health investments.",
        "worth": "28400000000",
        "worth_display": "$28.4 B",
        "inr_display": "₹2.35 Lakh Cr",
        "companies": "Sun Pharmaceutical Industries"
    }
}

for fname, meta in profile_meta.items():
    filepath = os.path.join(site_dir, "profiles", fname)
    if not os.path.exists(filepath):
        continue
    with open(filepath, "r", encoding="utf-8") as f:
        html = f.read()

    canonical_url = f"https://billionairewatch.in/profiles/{fname}"
    meta_title = meta["title"]
    meta_desc = meta["desc"]
    person_name = meta["name"]

    # 1. Ensure canonical tag
    if 'rel="canonical"' not in html and "rel='canonical'" not in html:
        canonical_tag = f'\n    <!-- Canonical URL -->\n    <link rel="canonical" href="{canonical_url}">\n'
        html = html.replace("</head>", canonical_tag + "</head>")

    # 2. Ensure OpenGraph and Twitter card
    if "og:title" not in html:
        og_tags = f"""
    <!-- Open Graph / Social Sharing -->
    <meta property="og:type" content="profile">
    <meta property="og:url" content="{canonical_url}">
    <meta property="og:title" content="{meta_title}">
    <meta property="og:description" content="{meta_desc}">
    <meta property="og:site_name" content="Billionaire Watch">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{meta_title}">
    <meta name="twitter:description" content="{meta_desc}">
"""
        html = html.replace("</head>", og_tags + "</head>")

    # 3. Add Preconnect to improve Core Web Vitals
    if "preconnect" not in html:
        preconnect_tags = """
    <!-- Preconnect for Core Web Vitals -->
    <link rel="preconnect" href="https://cdnjs.cloudflare.com" crossorigin>
    <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
"""
        html = html.replace("</head>", preconnect_tags + "</head>")

    # 4. Add BreadcrumbList Schema
    breadcrumb_schema = f"""
    <script type="application/ld+json">
    {{
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {{
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://billionairewatch.in/"
        }},
        {{
          "@type": "ListItem",
          "position": 2,
          "name": "Profiles",
          "item": "https://billionairewatch.in/#rankings"
        }},
        {{
          "@type": "ListItem",
          "position": 3,
          "name": "{person_name}",
          "item": "{canonical_url}"
        }}
      ]
    }}
    </script>
"""
    if "BreadcrumbList" not in html:
        html = html.replace("</head>", breadcrumb_schema + "</head>")

    # 5. Insert AdSense In-Article Ad Unit after biography section (clean native ad container)
    ad_unit = """
        <!-- AdSense In-Article Responsive Ad -->
        <div class="ad-container" style="margin: 25px auto; max-width: 728px; text-align: center; overflow: hidden; min-height: 90px;">
            <span style="display: block; font-size: 10px; color: #64748b; letter-spacing: 0.5px; margin-bottom: 4px; text-transform: uppercase;">Advertisement</span>
            <ins class="adsbygoogle"
                 style="display:block; text-align:center;"
                 data-ad-layout="in-article"
                 data-ad-format="fluid"
                 data-ad-client="ca-pub-2776727085751679"
                 data-ad-slot="auto"></ins>
            <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
        </div>
"""
    if 'data-ad-layout="in-article"' not in html:
        html = re.sub(r"(</section>\s*<section class=['\"]chart-section)", ad_unit + r"\1", html, count=1)

    with open(filepath, "w", encoding="utf-8") as f:
        f.write(html)
    print("Enhanced SEO for profile:", fname)

# Also enhance analysis.html
analysis_path = os.path.join(site_dir, "analysis.html")
if os.path.exists(analysis_path):
    with open(analysis_path, "r", encoding="utf-8") as f:
        a_html = f.read()
    if 'rel="canonical"' not in a_html:
        extra_head = """
    <link rel="canonical" href="https://billionairewatch.in/analysis.html">
    <meta property="og:type" content="article">
    <meta property="og:url" content="https://billionairewatch.in/analysis.html">
    <meta property="og:title" content="Billionaire Wealth Analysis & Comparative Research 2026 | Billionaire Watch">
    <meta property="og:description" content="In-depth analysis of global wealth concentration, industry breakdowns, and tech vs conglomerate growth patterns in 2026.">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": "Billionaire Wealth Analysis & Comparative Research 2026",
      "url": "https://billionairewatch.in/analysis.html",
      "publisher": {
        "@type": "Organization",
        "name": "Billionaire Watch",
        "url": "https://billionairewatch.in/"
      }
    }
    </script>
"""
        a_html = a_html.replace("</head>", extra_head + "</head>")
        with open(analysis_path, "w", encoding="utf-8") as f:
            f.write(a_html)
        print("Enhanced analysis.html")
