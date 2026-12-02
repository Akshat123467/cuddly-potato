export interface WealthComposition {
  name: string;
  value: number;
  color: string;
}

export interface CareerMilestone {
  year: string;
  event: string;
}

export interface Billionaire {
  id: string;
  name: string;
  netWorth: number; // in billions USD (real-time March 2026)
  dailyChange: number; // percentage
  source: string;
  country: string;
  rank: number;
  globalRank?: number;
  indiaRank?: number;
  usaRank?: number;
  region: 'global' | 'india' | 'usa';
  image: string;
  initials: string;
  age: number;
  bio: string;
  wealthComposition: WealthComposition[];
  careerTimeline: CareerMilestone[];
  philanthropy: string;
  historicalYears: number[];
  historicalValues: number[];
  chartColor: string;
  profileUrl: string;
}

export interface InsightArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  readTime: string;
  date: string;
  excerpt: string;
  url: string;
  author: string;
}

export const BILLIONAIRES_DATA: Billionaire[] = [
  // 1. ELON MUSK
  {
    id: 'elon-musk',
    name: 'Elon Musk',
    netWorth: 852.0,
    dailyChange: 2.5,
    source: 'Tesla, SpaceX, xAI',
    country: 'US',
    rank: 1,
    globalRank: 1,
    usaRank: 1,
    region: 'global',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Elon+Musk',
    initials: 'EM',
    age: 54,
    bio: "Elon Musk stands as the world's wealthiest individual with an estimated $852 billion. His wealth primarily stems from Tesla's dominant market leadership in electric autonomous vehicles and megapack grid storage, SpaceX's historic Starship commercial deployments and highly profitable Starlink orbital constellation, and xAI.",
    wealthComposition: [
      { name: 'Tesla Inc', value: 52, color: '#f94144' },
      { name: 'SpaceX', value: 38, color: '#f3722c' },
      { name: 'xAI & Other Ventures', value: 10, color: '#f9c74f' }
    ],
    careerTimeline: [
      { year: '2002', event: 'Founded SpaceX with $100M PayPal proceeds' },
      { year: '2004', event: 'Joined Tesla Motors as lead investor and Chairman' },
      { year: '2008', event: 'Took reins as CEO during Model S engineering' },
      { year: '2020', event: 'Tesla entered S&P 500, igniting historic stock rally' },
      { year: '2025', event: 'Starship completed commercial orbital flights' },
      { year: '2026', event: 'Net worth hits record $852B on AI and robotics breakthroughs' }
    ],
    philanthropy: 'Donated over $8 billion worth of equity to renewable energy research, science education, and the XPRIZE Global Carbon Removal initiative.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [11.6, 13.9, 20.8, 19.9, 22.3, 25.6, 36.2, 151, 219, 340, 852],
    chartColor: '#f94144',
    profileUrl: '/live-site/profiles/elon-musk.html'
  },

  // 2. LARRY PAGE
  {
    id: 'larry-page',
    name: 'Larry Page',
    netWorth: 256.9,
    dailyChange: 1.8,
    source: 'Google / Alphabet',
    country: 'US',
    rank: 2,
    globalRank: 2,
    usaRank: 2,
    region: 'global',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Larry+Page',
    initials: 'LP',
    age: 52,
    bio: "Larry Page ranks second globally with approximately $256.9 billion. His fortune is propelled by Alphabet's core enterprise search monopolies, accelerated AI cloud subscriptions, and autonomous taxi revenue through Waymo.",
    wealthComposition: [
      { name: 'Alphabet Class A & C', value: 85, color: '#8ac926' },
      { name: 'Waymo & DeepTech Stakes', value: 15, color: '#1982c4' }
    ],
    careerTimeline: [
      { year: '1998', event: 'Co-founded Google with Sergey Brin in Stanford dorm' },
      { year: '2004', event: 'Google completed landmark NASDAQ IPO' },
      { year: '2011', event: 'Returned as Google Chief Executive Officer' },
      { year: '2015', event: 'Architected Alphabet corporate restructuring' },
      { year: '2026', event: 'Autonomous Waymo scale and Gemini enterprise adoption surge' }
    ],
    philanthropy: 'Endowed the Carl Victor Page Memorial Foundation with over $3 billion focused on pediatric healthcare, clean energy, and education.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [37.2, 40.7, 44.6, 48.8, 53.4, 58.9, 67.5, 91.5, 123, 198, 256.9],
    chartColor: '#8ac926',
    profileUrl: '/live-site/profiles/larry-page.html'
  },

  // 3. LARRY ELLISON
  {
    id: 'larry-ellison',
    name: 'Larry Ellison',
    netWorth: 245.0,
    dailyChange: 1.5,
    source: 'Oracle Corporation',
    country: 'US',
    rank: 3,
    globalRank: 3,
    usaRank: 3,
    region: 'global',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Larry+Ellison',
    initials: 'LE',
    age: 81,
    bio: "Larry Ellison is co-founder, executive chairman and Chief Technology Officer of database juggernaut Oracle, owning over 40% of the firm. His wealth has exploded due to Oracle Cloud Infrastructure (OCI) hosting premier AI model clusters.",
    wealthComposition: [
      { name: 'Oracle Equity', value: 82, color: '#3a86ff' },
      { name: 'Tesla Stakes', value: 10, color: '#f94144' },
      { name: 'Lanai Island Real Estate', value: 8, color: '#ffca3a' }
    ],
    careerTimeline: [
      { year: '1977', event: 'Co-founded Software Development Labs with $2,000' },
      { year: '1986', event: 'Oracle went public, achieving worldwide relational db dominance' },
      { year: '2014', event: 'Stepped down as CEO, became Executive Chairman and CTO' },
      { year: '2024', event: 'Oracle Cloud infrastructure contracts boom with top AI labs' },
      { year: '2026', event: 'OCI multi-cloud database partnerships drive stock to record highs' }
    ],
    philanthropy: 'Has donated over $1.5 billion towards biomedical research, cancer therapies, and wildlife conservation.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [49.3, 49.3, 58.4, 60.3, 62.5, 65.1, 72.6, 93, 117, 192, 245],
    chartColor: '#3a86ff',
    profileUrl: '/live-site/profiles/larry-ellison.html'
  },

  // 4. JEFF BEZOS
  {
    id: 'jeff-bezos',
    name: 'Jeff Bezos',
    netWorth: 242.4,
    dailyChange: -0.4,
    source: 'Amazon, Blue Origin',
    country: 'US',
    rank: 4,
    globalRank: 4,
    usaRank: 4,
    region: 'global',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Jeff+Bezos',
    initials: 'JB',
    age: 62,
    bio: "Jeff Bezos founded global retail and cloud computing infrastructure leader Amazon in 1994. In addition to his substantial Amazon equity, he personally finances commercial space pioneer Blue Origin and holds extensive media and property portfolios.",
    wealthComposition: [
      { name: 'Amazon Shares', value: 74, color: '#ff9f1c' },
      { name: 'Blue Origin & Space Assets', value: 18, color: '#1982c4' },
      { name: 'Bezos Expeditions & Cash', value: 8, color: '#8ac926' }
    ],
    careerTimeline: [
      { year: '1994', event: 'Founded Amazon out of his Seattle garage' },
      { year: '2000', event: 'Privately founded aerospace venture Blue Origin' },
      { year: '2006', event: 'Launched Amazon Web Services (AWS), transforming cloud compute' },
      { year: '2021', event: 'Stepped down as Amazon CEO to become Executive Chairman' },
      { year: '2026', event: 'Blue Origin New Glenn achieves operational satellite delivery' }
    ],
    philanthropy: 'Committed $10 billion to the Bezos Earth Fund to combat climate change, alongside the Day 1 Fund for early education.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [60.8, 72.8, 99.6, 112, 131, 160, 184, 177, 171, 194, 242.4],
    chartColor: '#ff9f1c',
    profileUrl: '/live-site/profiles/jeff-bezos.html'
  },

  // 5. SERGEY BRIN
  {
    id: 'sergey-brin',
    name: 'Sergey Brin',
    netWorth: 237.1,
    dailyChange: 1.6,
    source: 'Google / Alphabet',
    country: 'US',
    rank: 5,
    globalRank: 5,
    usaRank: 5,
    region: 'global',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Sergey+Brin',
    initials: 'SB',
    age: 52,
    bio: "Sergey Brin co-founded Google with Larry Page in 1998. He remains an active board member and controlling shareholder of Alphabet, heavily focused on next-generation Gemini model research and zero-emission airship aviation.",
    wealthComposition: [
      { name: 'Alphabet Equity', value: 88, color: '#1982c4' },
      { name: 'LTA Research (Airships)', value: 8, color: '#8ac926' },
      { name: 'Ventures & Liquid Reserves', value: 4, color: '#ffca3a' }
    ],
    careerTimeline: [
      { year: '1998', event: 'Co-created Google search engine at Stanford' },
      { year: '2010', event: 'Led Google X moonshots including Waymo and Glass' },
      { year: '2019', event: 'Transitioned from Alphabet presidency to board controller' },
      { year: '2023', event: 'Returned to hands-on AI model development for Gemini' },
      { year: '2026', event: 'Gemini multimodal ecosystem drives multi-billion dollar enterprise revenue' }
    ],
    philanthropy: 'Has contributed more than $1.2 billion to Parkinson’s disease genetics research and clean transportation.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [36.4, 39.8, 43.5, 47.6, 52.1, 57.5, 65.9, 89, 118, 189, 237.1],
    chartColor: '#1982c4',
    profileUrl: '/live-site/profiles/sergey-brin.html'
  },

  // 6. MARK ZUCKERBERG
  {
    id: 'mark-zuckerberg',
    name: 'Mark Zuckerberg',
    netWorth: 226.3,
    dailyChange: 1.2,
    source: 'Meta Platforms',
    country: 'US',
    rank: 6,
    globalRank: 6,
    usaRank: 6,
    region: 'global',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Mark+Zuckerberg',
    initials: 'MZ',
    age: 41,
    bio: "Mark Zuckerberg launched Facebook in 2004. As CEO of Meta, he oversees the primary digital social network across Instagram, WhatsApp, and Facebook, commanding over 3.2 billion daily active users worldwide.",
    wealthComposition: [
      { name: 'Meta Platforms (META)', value: 92, color: '#577590' },
      { name: 'Real Estate & Private Assets', value: 8, color: '#f9c74f' }
    ],
    careerTimeline: [
      { year: '2004', event: 'Launched TheFacebook from Harvard undergraduate dormitory' },
      { year: '2012', event: 'Acquired Instagram for $1B; completed NASDAQ IPO' },
      { year: '2014', event: 'Acquired WhatsApp for $19B' },
      { year: '2023', event: 'Year of Efficiency tripled Meta profitability' },
      { year: '2026', event: 'Open-source Llama AI models and AI smart glasses lead category' }
    ],
    philanthropy: 'Through the Chan Zuckerberg Initiative, pledged 99% of Meta holdings toward curing and managing global diseases.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [44.6, 56, 71, 62.3, 55.5, 69.6, 97, 85, 64, 105, 226.3],
    chartColor: '#577590',
    profileUrl: '/live-site/profiles/mark-zuckerberg.html'
  },

  // 7. BERNARD ARNAULT
  {
    id: 'bernard-arnault',
    name: 'Bernard Arnault',
    netWorth: 194.9,
    dailyChange: -0.8,
    source: 'LVMH Moët Hennessy',
    country: 'FR',
    rank: 7,
    globalRank: 7,
    region: 'global',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Bernard+Arnault',
    initials: 'BA',
    age: 77,
    bio: "Bernard Arnault presides over the world's foremost luxury conglomerate LVMH, encompassing 75 venerable houses including Louis Vuitton, Christian Dior, Tiffany & Co., and Moët & Chandon.",
    wealthComposition: [
      { name: 'LVMH Holding Stakes', value: 85, color: '#6a4c93' },
      { name: 'Christian Dior SE', value: 10, color: '#3a86ff' },
      { name: 'Fine Art & High-End Properties', value: 5, color: '#ffca3a' }
    ],
    careerTimeline: [
      { year: '1984', event: 'Acquired bankrupt textile owner Boussac containing Christian Dior' },
      { year: '1989', event: 'Became controlling majority shareholder of LVMH' },
      { year: '2021', event: 'Completed record $15.8B acquisition of Tiffany & Co.' },
      { year: '2026', event: 'Integrated next-generation family leadership across major maisons' }
    ],
    philanthropy: 'Pledged over €200 million for the restoration of Notre-Dame Cathedral and major European art conservation foundations.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [39.5, 41.5, 76, 91.9, 106, 152, 180, 150, 211, 192, 194.9],
    chartColor: '#6a4c93',
    profileUrl: '/live-site/profiles/bernard-arnault.html'
  },

  // 8. WARREN BUFFETT
  {
    id: 'warren-buffett',
    name: 'Warren Buffett',
    netWorth: 154.0,
    dailyChange: 0.3,
    source: 'Berkshire Hathaway',
    country: 'US',
    rank: 8,
    globalRank: 8,
    usaRank: 7,
    region: 'global',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Warren+Buffett',
    initials: 'WB',
    age: 95,
    bio: "Revered as the Oracle of Omaha, Warren Buffett is universally regarded as history's most disciplined capital allocator. He controls Berkshire Hathaway, with vast operating assets across railways, insurance, and utilities.",
    wealthComposition: [
      { name: 'Berkshire Hathaway Class A', value: 98, color: '#ff595e' },
      { name: 'Cash Reserves & Personal Assets', value: 2, color: '#f9c74f' }
    ],
    careerTimeline: [
      { year: '1965', event: 'Purchased controlling stake in textile manufacturer Berkshire Hathaway' },
      { year: '2006', event: 'Pledged more than 99% of total lifetime wealth to charity' },
      { year: '2020', event: 'Steered Berkshire to over $150B cash reserves through turbulent cycles' },
      { year: '2026', event: 'Record operating profits across BNSF Railway, Geico, and energy fleets' }
    ],
    philanthropy: 'Has given away more than $55 billion, primarily through the Bill & Melinda Gates Foundation.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [60.8, 75.6, 84, 82.5, 87, 80.8, 96, 109, 118, 121, 154],
    chartColor: '#ff595e',
    profileUrl: '/live-site/profiles/warren-buffett.html'
  },

  // 9. AMANCIO ORTEGA
  {
    id: 'amancio-ortega',
    name: 'Amancio Ortega',
    netWorth: 124.0,
    dailyChange: -0.2,
    source: 'Inditex (Zara)',
    country: 'ES',
    rank: 9,
    globalRank: 9,
    region: 'global',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Amancio+Ortega',
    initials: 'AO',
    age: 89,
    bio: "Amancio Ortega revolutionized global retail supply chains as the co-founder of Inditex (Zara). He reinvests hundreds of millions in annual dividend cash flow into prime commercial skyscrapers worldwide.",
    wealthComposition: [
      { name: 'Inditex Stakes (~60%)', value: 76, color: '#4cc9f0' },
      { name: 'Pontegadea Real Estate Portfolio', value: 24, color: '#3a86ff' }
    ],
    careerTimeline: [
      { year: '1975', event: 'Opened premier Zara storefront in A Coruña, Spain' },
      { year: '2001', event: 'Inditex listed on Madrid Stock Exchange in landmark IPO' },
      { year: '2015', event: 'Briefly became the richest person in the world' },
      { year: '2026', event: 'Pontegadea global property assets top $25 billion valuation' }
    ],
    philanthropy: 'Funds advanced oncology radiation machines across public Spanish hospitals through the Amancio Ortega Foundation.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [67, 71, 77, 83, 70, 62.7, 55.1, 77, 65, 78, 124],
    chartColor: '#4cc9f0',
    profileUrl: '/live-site/profiles/amancio-ortega.html'
  },

  // 10. STEVE BALLMER
  {
    id: 'steve-ballmer',
    name: 'Steve Ballmer',
    netWorth: 118.0,
    dailyChange: 0.6,
    source: 'Microsoft, LA Clippers',
    country: 'US',
    rank: 10,
    globalRank: 10,
    usaRank: 8,
    region: 'global',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Steve+Ballmer',
    initials: 'SB',
    age: 70,
    bio: "Steve Ballmer was Microsoft's energetic Chief Executive Officer from 2000 to 2014. He holds significant Microsoft shares and is the enthusiastic owner of the NBA's Los Angeles Clippers.",
    wealthComposition: [
      { name: 'Microsoft Shares (MSFT)', value: 89, color: '#f15bb5' },
      { name: 'LA Clippers & Intuit Dome', value: 8, color: '#ffca3a' },
      { name: 'Liquid Investments', value: 3, color: '#1982c4' }
    ],
    careerTimeline: [
      { year: '1980', event: 'Joined Microsoft as employee #30 with 8% equity share' },
      { year: '2000', event: 'Succeeded Bill Gates as Microsoft Chief Executive' },
      { year: '2014', event: 'Acquired NBA Los Angeles Clippers for $2B cash' },
      { year: '2026', event: 'Debuted world-class $2B Intuit Dome arena complex' }
    ],
    philanthropy: 'Established USAFacts to publish transparent civic data and donated over $3 billion to economic mobility programs.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [25.3, 27.7, 30.3, 33.2, 36.3, 41.2, 52.7, 80, 107, 138, 118],
    chartColor: '#f15bb5',
    profileUrl: '/live-site/profiles/steve-ballmer.html'
  },

  // 11. MUKESH AMBANI (INDIA #1)
  {
    id: 'mukesh-ambani',
    name: 'Mukesh Ambani',
    netWorth: 92.5,
    dailyChange: 1.2,
    source: 'Reliance Industries',
    country: 'IN',
    rank: 1,
    globalRank: 11,
    indiaRank: 1,
    region: 'india',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Mukesh+Ambani',
    initials: 'MA',
    age: 68,
    bio: "Mukesh Ambani commands India's most valuable enterprise, Reliance Industries. Reliance dominates oil refining, nationwide 5G telecom services via Jio (over 480M subscribers), and India's largest retail network.",
    wealthComposition: [
      { name: 'Reliance Industries (~50%)', value: 76, color: '#3a86ff' },
      { name: 'Jio Platforms & Retail Stakes', value: 18, color: '#8ac926' },
      { name: 'Antilia & Private Real Estate', value: 6, color: '#f9c74f' }
    ],
    careerTimeline: [
      { year: '1981', event: 'Joined father Dhirubhai to pioneer Indian synthetic textiles' },
      { year: '2002', event: 'Took over as Chairman following founder Dhirubhai Ambani passing' },
      { year: '2016', event: 'Launched Reliance Jio with disruptive free 4G data' },
      { year: '2020', event: 'Raised $20B from Meta, Google and global sovereign wealth' },
      { year: '2026', event: 'Expands massive green hydrogen and solar gigafactories at Jamnagar' }
    ],
    philanthropy: 'Leads the Reliance Foundation providing nationwide disaster relief, medical care, and rural transformation programs.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [20.6, 22.9, 38, 41.2, 50.4, 64.2, 88.7, 84.5, 90.7, 91.8, 92.5],
    chartColor: '#3a86ff',
    profileUrl: '/live-site/profiles/mukesh-ambani.html'
  },

  // 12. GAUTAM ADANI (INDIA #2)
  {
    id: 'gautam-adani',
    name: 'Gautam Adani',
    netWorth: 56.3,
    dailyChange: 2.1,
    source: 'Adani Group',
    country: 'IN',
    rank: 2,
    globalRank: 12,
    indiaRank: 2,
    region: 'india',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Gautam+Adani',
    initials: 'GA',
    age: 63,
    bio: "Gautam Adani chairs the Adani Group, a strategic infrastructure empire encompassing India's largest commercial port network, international airports, thermal power, and massive solar generation assets.",
    wealthComposition: [
      { name: 'Adani Ports & SEZ', value: 38, color: '#8ac926' },
      { name: 'Adani Green Energy', value: 32, color: '#4cc9f0' },
      { name: 'Adani Enterprises & Transmission', value: 30, color: '#f94144' }
    ],
    careerTimeline: [
      { year: '1988', event: 'Founded Adani Exports as a merchant trading business' },
      { year: '1995', event: 'Won Mundra Port concession, building India’s largest private port' },
      { year: '2022', event: 'Acquired Holcim’s Indian cement business for $10.5 billion' },
      { year: '2026', event: 'Khavda 30GW renewable hybrid energy park powers nationwide grid' }
    ],
    philanthropy: 'Committed ₹60,000 crore ($7.7B) to healthcare, education, and skill development via the Adani Foundation.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [5.5, 7.1, 9.2, 11.8, 15.1, 25.2, 90, 150, 60.8, 68.3, 56.3],
    chartColor: '#8ac926',
    profileUrl: '/live-site/profiles/gautam-adani.html'
  },

  // 13. SAVITRI JINDAL (INDIA #3)
  {
    id: 'savitri-jindal',
    name: 'Savitri Jindal',
    netWorth: 35.5,
    dailyChange: 0.8,
    source: 'O.P. Jindal Group',
    country: 'IN',
    rank: 3,
    globalRank: 13,
    indiaRank: 3,
    region: 'india',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Savitri+Jindal',
    initials: 'SJ',
    age: 75,
    bio: "Savitri Jindal is Chairperson Emeritus of the O.P. Jindal Group, making her the wealthiest woman in India. The group spans market-leading heavy industries including JSW Steel, Jindal Steel & Power, and JSW Energy.",
    wealthComposition: [
      { name: 'JSW Steel Equity', value: 54, color: '#4cc9f0' },
      { name: 'Jindal Steel & Power (JSPL)', value: 30, color: '#ffca3a' },
      { name: 'JSW Energy & Ports', value: 16, color: '#f94144' }
    ],
    careerTimeline: [
      { year: '2005', event: 'Became Chairperson following the untimely demise of O.P. Jindal' },
      { year: '2010', event: 'JSW expands manufacturing to become India’s top private steelmaker' },
      { year: '2024', event: 'Confirmed as richest woman in India with over $30B fortune' },
      { year: '2026', event: 'JSW green energy and electric mobility divisions expand market cap' }
    ],
    philanthropy: 'Chairs educational trusts and healthcare facilities serving rural Haryana and industrial heartlands across India.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [5.8, 6.3, 6.9, 7.5, 8.2, 9.0, 10.5, 18, 25, 32, 35.5],
    chartColor: '#4cc9f0',
    profileUrl: '/live-site/profiles/savitri-jindal.html'
  },

  // 14. SHIV NADAR (INDIA #4)
  {
    id: 'shiv-nadar',
    name: 'Shiv Nadar',
    netWorth: 34.5,
    dailyChange: 0.5,
    source: 'HCL Technologies',
    country: 'IN',
    rank: 4,
    globalRank: 14,
    indiaRank: 4,
    region: 'india',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Shiv+Nadar',
    initials: 'SN',
    age: 80,
    bio: "Shiv Nadar is an Indian information technology pioneer who co-founded HCL in 1976. HCL Technologies is a premier global technology services powerhouse serving Fortune 500 corporations worldwide.",
    wealthComposition: [
      { name: 'HCL Technologies (HCLTECH)', value: 86, color: '#6a4c93' },
      { name: 'Shiv Nadar Foundation & Assets', value: 14, color: '#3a86ff' }
    ],
    careerTimeline: [
      { year: '1976', event: 'Co-founded HCL in a Delhi garage to manufacture digital microcomputers' },
      { year: '1999', event: 'Completed HCL Technologies public market listing' },
      { year: '2020', event: 'Transitioned executive leadership to daughter Roshni Nadar Malhotra' },
      { year: '2026', event: 'Ranked as India’s highest philanthropic donor for the fifth consecutive year' }
    ],
    philanthropy: 'Has donated over $1.3 billion through the Shiv Nadar Foundation, establishing premier research universities and free rural academies.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [14.8, 16.2, 17.7, 19.3, 21.1, 23.1, 25.3, 28.5, 31.5, 34.9, 34.5],
    chartColor: '#6a4c93',
    profileUrl: '/live-site/profiles/shiv-nadar.html'
  },

  // 15. DILIP SHANGHVI (INDIA #5)
  {
    id: 'dilip-shanghvi',
    name: 'Dilip Shanghvi',
    netWorth: 24.9,
    dailyChange: 1.1,
    source: 'Sun Pharmaceutical',
    country: 'IN',
    rank: 5,
    globalRank: 15,
    indiaRank: 5,
    region: 'india',
    image: 'https://placehold.co/400x400/16213e/f9c74f?text=Dilip+Shanghvi',
    initials: 'DS',
    age: 70,
    bio: "Dilip Shanghvi borrowed $200 from his father in 1983 to launch Sun Pharmaceutical. Through shrewd acquisitions like Ranbaxy, he transformed Sun into India's most valuable drugmaker and the fourth-largest specialty generic pharma firm globally.",
    wealthComposition: [
      { name: 'Sun Pharma Stakes (~54%)', value: 88, color: '#ffca3a' },
      { name: 'Sun Petrochemicals & Green Tech', value: 12, color: '#8ac926' }
    ],
    careerTimeline: [
      { year: '1983', event: 'Founded Sun Pharma with a two-person team in Vapi, Gujarat' },
      { year: '2014', event: 'Acquired Ranbaxy Laboratories for $4B, creating global pharma giant' },
      { year: '2023', event: 'Specialty dermatological medicine franchise exceeds $1B in US sales' },
      { year: '2026', event: 'Sun Pharma reaches all-time record market capitalization' }
    ],
    philanthropy: 'Supports healthcare access and educational scholarships in Gujarat and Maharashtra.',
    historicalYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    historicalValues: [18.4, 20.1, 22.0, 16.3, 12.5, 15.8, 18.5, 21.8, 23.5, 24.2, 24.9],
    chartColor: '#ffca3a',
    profileUrl: '/live-site/profiles/dilip-shanghvi.html'
  }
];

export const INSIGHTS_DATA: InsightArticle[] = [
  {
    id: 'trillionaire-race',
    title: 'First Trillionaire 2027: Elon Musk & The Race to $1,000,000,000,000',
    slug: 'first-trillionaire-race',
    category: 'Wealth Forecast',
    readTime: '6 min read',
    date: 'March 2026',
    excerpt: 'Analyzing the mathematical probability and compound annual growth rates that could make Elon Musk the world’s first trillionaire by late 2027.',
    url: '/live-site/insights/first-trillionaire-race.html',
    author: 'Wealth Research Desk'
  },
  {
    id: 'ambani-family-office',
    title: "Mukesh Ambani's Family Office: Inside Asia's Most Powerful Financial Machine",
    slug: 'mukesh-ambani-family-office',
    category: 'Family Office',
    readTime: '8 min read',
    date: 'March 2026',
    excerpt: 'How Reliance’s controlling family structures global assets, real estate across London and New York, and multi-generational succession planning.',
    url: '/live-site/insights/mukesh-ambani-family-office.html',
    author: 'Institutional Wealth Desk'
  },
  {
    id: 'california-wealth-tax',
    title: 'California Wealth Tax 2026: The Exodus to Texas, Florida and Beyond',
    slug: 'california-wealth-tax-explained',
    category: 'Tax & Regulation',
    readTime: '7 min read',
    date: 'March 2026',
    excerpt: 'A deep-dive into the legal thresholds, constitutional challenges, and aggressive relocation strategies utilized by Silicon Valley founders.',
    url: '/live-site/insights/california-wealth-tax-explained.html',
    author: 'Policy Analytics'
  },
  {
    id: 'investment-strategy',
    title: 'Billionaire Investment Strategy 2026: AI Infrastructure & Sovereign Funds',
    slug: 'billionaire-investment-strategy-2026',
    category: 'Market Trends',
    readTime: '5 min read',
    date: 'March 2026',
    excerpt: 'Where the ultra-wealthy are allocating capital: private equity secondary markets, nuclear power for data centers, and defense robotics.',
    url: '/live-site/insights/billionaire-investment-strategy-2026.html',
    author: 'Global Strategy'
  },
  {
    id: 'strategic-philanthropy',
    title: 'Strategic Philanthropy in 2026: The Evolution of the Giving Pledge',
    slug: 'billionaire-philanthropy-2026',
    category: 'Philanthropy',
    readTime: '6 min read',
    date: 'March 2026',
    excerpt: 'Examining how modern billionaires deploy philanthropic capital via LLC vehicles, donor-advised funds, and catalytic climate venture funds.',
    url: '/live-site/insights/billionaire-philanthropy-2026.html',
    author: 'Philanthropy Desk'
  },
  {
    id: 'wealth-lessons',
    title: '7 Lessons from the Top 1%: How Dynastic Wealth Survives Generations',
    slug: 'billionaire-wealth-strategies',
    category: 'Wealth Architecture',
    readTime: '9 min read',
    date: 'March 2026',
    excerpt: 'Asset protection trusts, buy-borrow-die tax methodologies, and risk hedging tactics derived from century-old family office archives.',
    url: '/live-site/insights/billionaire-wealth-strategies.html',
    author: 'Executive Intelligence'
  }
];
