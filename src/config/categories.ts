export interface CategoryDefinition {
  slug: string;
  name: string;
  shortName: string;
  group: CategoryGroupId;
  description: string;
  guardianSection?: string;
  guardianQuery?: string;
  nytDesk?: string;
  keywords: string[];
  rssFeeds: { url: string; sourceName: string }[];
}

export type CategoryGroupId =
  | 'global-affairs'
  | 'business-markets'
  | 'tech-science'
  | 'culture-entertainment'
  | 'sports-living';

export interface CategoryGroup {
  id: CategoryGroupId;
  label: string;
}

export const CATEGORY_GROUPS: CategoryGroup[] = [
  { id: 'global-affairs', label: 'Global & Affairs' },
  { id: 'business-markets', label: 'Business & Markets' },
  { id: 'tech-science', label: 'Technology & Science' },
  { id: 'culture-entertainment', label: 'Culture & Entertainment' },
  { id: 'sports-living', label: 'Sports & Living' }
];

export const CATEGORIES: CategoryDefinition[] = [
  // 1. Global & Affairs (5)
  {
    slug: 'world',
    name: 'World / Global News',
    shortName: 'World',
    group: 'global-affairs',
    description: 'International reporting, global summits, diplomacy, and major developments across every continent.',
    guardianSection: 'world',
    nytDesk: 'Foreign',
    keywords: ['world', 'global', 'international', 'un', 'summit', 'europe', 'asia', 'africa', 'americas'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/world/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'india',
    name: 'India',
    shortName: 'India',
    group: 'global-affairs',
    description: 'National affairs, Indian economy, parliament, states, infrastructure, and civic developments across India.',
    guardianSection: 'world',
    guardianQuery: 'India OR Delhi OR Mumbai OR Bengaluru',
    nytDesk: 'Foreign',
    keywords: ['india', 'indian', 'delhi', 'mumbai', 'bengaluru', 'kolkata', 'chennai', 'rbi', 'modi', 'parliament'],
    rssFeeds: [
      { url: 'https://www.thehindu.com/news/national/feeder/default.rss', sourceName: 'The Hindu' },
      { url: 'https://www.theguardian.com/world/india/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/world/asia/india/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'politics',
    name: 'Politics',
    shortName: 'Politics',
    group: 'global-affairs',
    description: 'Elections, legislation, governance, public policy, and political accountability worldwide.',
    guardianSection: 'politics',
    nytDesk: 'Politics',
    keywords: ['election', 'parliament', 'senate', 'president', 'prime minister', 'policy', 'government', 'vote', 'law'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/politics/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/politics/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'international-relations',
    name: 'International Relations',
    shortName: 'Intl. Relations',
    group: 'global-affairs',
    description: 'Geopolitics, treaties, trade pacts, security alliances, and diplomatic missions.',
    guardianSection: 'world',
    guardianQuery: 'diplomacy OR treaty OR NATO OR "United Nations" OR sanctions OR geopolitical',
    nytDesk: 'Foreign',
    keywords: ['diplomacy', 'treaty', 'nato', 'united nations', 'sanctions', 'embassy', 'foreign minister', 'geopolitics', 'bilateral'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/world/foreignpolicy/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'crime-justice',
    name: 'Crime & Justice',
    shortName: 'Crime & Justice',
    group: 'global-affairs',
    description: 'Courts, constitutional rulings, law enforcement, investigations, and criminal justice.',
    guardianSection: 'law',
    guardianQuery: 'court OR supreme OR verdict OR police OR justice OR trial',
    nytDesk: 'National',
    keywords: ['court', 'judge', 'verdict', 'police', 'arrest', 'trial', 'lawsuit', 'supreme court', 'prosecutor', 'justice'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/law/rss', sourceName: 'The Guardian' },
      { url: 'https://www.theguardian.com/uk/ukcrime/rss', sourceName: 'The Guardian' }
    ]
  },

  // 2. Business & Markets (5)
  {
    slug: 'business',
    name: 'Business',
    shortName: 'Business',
    group: 'business-markets',
    description: 'Corporate strategy, earnings, leadership, retail, energy, and global industry shifts.',
    guardianSection: 'business',
    nytDesk: 'Business',
    keywords: ['company', 'ceo', 'merger', 'acquisition', 'earnings', 'revenue', 'retail', 'corporate', 'industry'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/business/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/business/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'finance',
    name: 'Finance',
    shortName: 'Finance',
    group: 'business-markets',
    description: 'Capital markets, banking, equities, fixed income, institutional investing, and personal finance.',
    guardianSection: 'business',
    guardianQuery: 'markets OR banking OR stocks OR investors OR "interest rates" OR bond',
    nytDesk: 'Business',
    keywords: ['bank', 'stock', 'equity', 'bond', 'investor', 'wall street', 'sensex', 'nifty', 'fund', 'dividend', 'finance'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/business/banking/rss', sourceName: 'The Guardian' },
      { url: 'https://www.theguardian.com/business/stock-markets/rss', sourceName: 'The Guardian' },
      { url: 'https://www.thehindu.com/business/markets/feeder/default.rss', sourceName: 'The Hindu' }
    ]
  },
  {
    slug: 'economics',
    name: 'Economics',
    shortName: 'Economics',
    group: 'business-markets',
    description: 'Macroeconomics, inflation, central banks, fiscal policy, GDP growth, and global trade.',
    guardianSection: 'business',
    guardianQuery: 'economy OR inflation OR GDP OR "central bank" OR recession OR trade',
    nytDesk: 'Business',
    keywords: ['gdp', 'inflation', 'recession', 'central bank', 'federal reserve', 'rbi', 'imf', 'tariff', 'fiscal', 'economy'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/business/economics/rss', sourceName: 'The Guardian' },
      { url: 'https://www.thehindu.com/business/Economy/feeder/default.rss', sourceName: 'The Hindu' }
    ]
  },
  {
    slug: 'startups',
    name: 'Startups',
    shortName: 'Startups',
    group: 'business-markets',
    description: 'Venture capital, founders, early-stage innovation, SaaS, unicorns, and startup ecosystems.',
    guardianSection: 'technology',
    guardianQuery: 'startup OR "venture capital" OR founder OR unicorn OR seed funding',
    nytDesk: 'Business',
    keywords: ['startup', 'venture capital', 'vc', 'founder', 'seed round', 'series a', 'unicorn', 'ipo', 'accelerator'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/business/startups/rss', sourceName: 'The Guardian' },
      { url: 'https://techcrunch.com/category/startups/feed/', sourceName: 'TechCrunch' }
    ]
  },
  {
    slug: 'cryptocurrency',
    name: 'Cryptocurrency',
    shortName: 'Cryptocurrency',
    group: 'business-markets',
    description: 'Digital assets, Bitcoin, Ethereum, blockchain infrastructure, exchanges, and crypto regulation.',
    guardianSection: 'technology',
    guardianQuery: 'cryptocurrency OR bitcoin OR ethereum OR blockchain OR crypto',
    nytDesk: 'Business',
    keywords: ['bitcoin', 'ethereum', 'crypto', 'cryptocurrency', 'blockchain', 'stablecoin', 'defi', 'token', 'exchange'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/technology/cryptocurrencies/rss', sourceName: 'The Guardian' },
      { url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', sourceName: 'CoinDesk' }
    ]
  },

  // 3. Technology & Science (5)
  {
    slug: 'technology',
    name: 'Technology',
    shortName: 'Technology',
    group: 'tech-science',
    description: 'Consumer hardware, cloud computing, semiconductors, cybersecurity, and digital policy.',
    guardianSection: 'technology',
    nytDesk: 'Technology',
    keywords: ['tech', 'software', 'hardware', 'chip', 'semiconductor', 'cybersecurity', 'cloud', 'apple', 'google', 'microsoft'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/technology/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'artificial-intelligence',
    name: 'Artificial Intelligence',
    shortName: 'AI',
    group: 'tech-science',
    description: 'Machine learning breakthroughs, foundation models, AI safety, regulation, and applied research.',
    guardianSection: 'technology',
    guardianQuery: '"artificial intelligence" OR "machine learning" OR OpenAI OR Anthropic OR DeepMind OR LLM',
    nytDesk: 'Technology',
    keywords: ['ai', 'artificial intelligence', 'machine learning', 'llm', 'neural', 'openai', 'deepmind', 'anthropic', 'model', 'robotics'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/technology/artificialintelligenceai/rss', sourceName: 'The Guardian' },
      { url: 'https://techcrunch.com/category/artificial-intelligence/feed/', sourceName: 'TechCrunch' }
    ]
  },
  {
    slug: 'science',
    name: 'Science',
    shortName: 'Science',
    group: 'tech-science',
    description: 'Peer-reviewed discoveries across physics, biology, genetics, archaeology, and earth sciences.',
    guardianSection: 'science',
    nytDesk: 'Science',
    keywords: ['science', 'research', 'study', 'physics', 'biology', 'genome', 'fossil', 'quantum', 'laboratory', 'scientist'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/science/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'space',
    name: 'Space',
    shortName: 'Space',
    group: 'tech-science',
    description: 'Orbital missions, astronomy, NASA, ISRO, ESA, SpaceX, planetary exploration, and telescopes.',
    guardianSection: 'science',
    guardianQuery: 'space OR NASA OR ISRO OR SpaceX OR astronomy OR Mars OR Moon OR telescope',
    nytDesk: 'Science',
    keywords: ['space', 'nasa', 'isro', 'spacex', 'esa', 'orbit', 'satellite', 'mars', 'moon', 'telescope', 'asteroid', 'rocket'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/science/space/rss', sourceName: 'The Guardian' },
      { url: 'https://www.space.com/feeds/all', sourceName: 'Space.com' }
    ]
  },
  {
    slug: 'environment',
    name: 'Environment',
    shortName: 'Environment',
    group: 'tech-science',
    description: 'Climate science, renewable energy transitions, biodiversity, oceans, and sustainability policy.',
    guardianSection: 'environment',
    nytDesk: 'Climate',
    keywords: ['climate', 'emissions', 'renewable', 'solar', 'biodiversity', 'wildfire', 'carbon', 'ocean', 'conservation', 'environment'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/environment/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', sourceName: 'BBC News' }
    ]
  },

  // 4. Culture & Entertainment (5)
  {
    slug: 'entertainment',
    name: 'Entertainment',
    shortName: 'Entertainment',
    group: 'culture-entertainment',
    description: 'Music, stage, arts, media industry, streaming, festivals, and global pop culture.',
    guardianSection: 'culture',
    nytDesk: 'Arts',
    keywords: ['music', 'album', 'concert', 'festival', 'arts', 'theatre', 'streaming', 'entertainment', 'culture'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/culture/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'movies-television',
    name: 'Movies & Television',
    shortName: 'Movies & TV',
    group: 'culture-entertainment',
    description: 'Cinema releases, box office, film festivals, television series, directors, and reviews.',
    guardianSection: 'film',
    guardianQuery: 'film OR cinema OR movie OR television OR series OR Oscars OR Netflix',
    nytDesk: 'Arts',
    keywords: ['film', 'movie', 'cinema', 'television', 'tv', 'series', 'box office', 'director', 'oscar', 'emmy', 'netflix'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/film/rss', sourceName: 'The Guardian' },
      { url: 'https://www.theguardian.com/tv-and-radio/rss', sourceName: 'The Guardian' }
    ]
  },
  {
    slug: 'celebrities',
    name: 'Celebrities',
    shortName: 'Celebrities',
    group: 'culture-entertainment',
    description: 'Profiles, interviews, public figures, award ceremonies, and cultural headlines.',
    guardianSection: 'lifeandstyle',
    guardianQuery: 'celebrity OR actor OR singer OR awards OR interview',
    nytDesk: 'Culture',
    keywords: ['celebrity', 'actor', 'actress', 'singer', 'star', 'awards', 'red carpet', 'interview', 'profile'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/lifeandstyle/celebrity/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'gaming',
    name: 'Gaming',
    shortName: 'Gaming',
    group: 'culture-entertainment',
    description: 'Video game releases, studio news, esports tournaments, consoles, and interactive media.',
    guardianSection: 'games',
    nytDesk: 'Technology',
    keywords: ['game', 'gaming', 'esports', 'playstation', 'xbox', 'nintendo', 'steam', 'pc gaming', 'studio', 'rpg'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/games/rss', sourceName: 'The Guardian' }
    ]
  },
  {
    slug: 'lifestyle',
    name: 'Lifestyle',
    shortName: 'Lifestyle',
    group: 'culture-entertainment',
    description: 'Design, architecture, food, modern living, work culture, and everyday ideas.',
    guardianSection: 'lifeandstyle',
    nytDesk: 'Styles',
    keywords: ['lifestyle', 'food', 'design', 'architecture', 'fashion', 'home', 'living', 'culture', 'work'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/lifeandstyle/rss', sourceName: 'The Guardian' }
    ]
  },

  // 5. Sports & Living (5)
  {
    slug: 'sports',
    name: 'Sports',
    shortName: 'Sports',
    group: 'sports-living',
    description: 'Cricket, football, tennis, Formula 1, Olympics, athletics, and global match coverage.',
    guardianSection: 'sport',
    nytDesk: 'Sports',
    keywords: ['cricket', 'football', 'soccer', 'tennis', 'f1', 'olympics', 'tournament', 'match', 'league', 'championship'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/sport/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/sport/rss.xml', sourceName: 'BBC Sport' },
      { url: 'https://www.thehindu.com/sport/feeder/default.rss', sourceName: 'The Hindu' }
    ]
  },
  {
    slug: 'health',
    name: 'Health',
    shortName: 'Health',
    group: 'sports-living',
    description: 'Public health, clinical medicine, nutrition science, healthcare systems, and medical breakthroughs.',
    guardianSection: 'society',
    guardianQuery: 'health OR medicine OR hospital OR vaccine OR clinical OR WHO',
    nytDesk: 'Health',
    keywords: ['health', 'medical', 'medicine', 'hospital', 'vaccine', 'clinical', 'disease', 'who', 'doctor', 'mental health'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/society/health/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/health/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'education',
    name: 'Education',
    shortName: 'Education',
    group: 'sports-living',
    description: 'Universities, schools, curriculum reform, higher education policy, and global learning trends.',
    guardianSection: 'education',
    nytDesk: 'Education',
    keywords: ['education', 'university', 'school', 'student', 'exam', 'college', 'teacher', 'curriculum', 'scholarship'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/education/rss', sourceName: 'The Guardian' },
      { url: 'https://feeds.bbci.co.uk/news/education/rss.xml', sourceName: 'BBC News' }
    ]
  },
  {
    slug: 'automotive',
    name: 'Automotive',
    shortName: 'Automotive',
    group: 'sports-living',
    description: 'Electric vehicles, mobility engineering, automakers, safety standards, and transport infrastructure.',
    guardianSection: 'technology',
    guardianQuery: 'automotive OR "electric vehicle" OR EV OR carmaker OR Tesla OR mobility',
    nytDesk: 'Automobiles',
    keywords: ['car', 'automotive', 'ev', 'electric vehicle', 'tesla', 'automaker', 'motor', 'battery', 'autonomous', 'vehicle'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/technology/motoring/rss', sourceName: 'The Guardian' },
      { url: 'https://www.theguardian.com/environment/electric-cars/rss', sourceName: 'The Guardian' }
    ]
  },
  {
    slug: 'travel',
    name: 'Travel',
    shortName: 'Travel',
    group: 'sports-living',
    description: 'Aviation, destinations, rail journeys, tourism policy, and cultural travel dispatches.',
    guardianSection: 'travel',
    nytDesk: 'Travel',
    keywords: ['travel', 'airline', 'aviation', 'flight', 'tourism', 'destination', 'hotel', 'rail', 'passport', 'visa'],
    rssFeeds: [
      { url: 'https://www.theguardian.com/travel/rss', sourceName: 'The Guardian' }
    ]
  }
];

export const CATEGORY_MAP: Record<string, CategoryDefinition> = Object.fromEntries(
  CATEGORIES.map((cat) => [cat.slug, cat])
);

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORY_MAP[slug.toLowerCase()];
}

export function getCategoriesByGroup(groupId: CategoryGroupId): CategoryDefinition[] {
  return CATEGORIES.filter((cat) => cat.group === groupId);
}

/** Homepage editorial sections matching Section 3D of the specification */
export const HOMEPAGE_CATEGORY_SECTIONS = [
  { slug: 'world', title: 'World', viewAllSlug: 'world', sourceSlugs: ['world'] },
  { slug: 'india', title: 'India', viewAllSlug: 'india', sourceSlugs: ['india'] },
  { slug: 'business-finance', title: 'Business & Finance', viewAllSlug: 'business', sourceSlugs: ['business', 'finance'] },
  { slug: 'tech-ai', title: 'Technology & AI', viewAllSlug: 'technology', sourceSlugs: ['technology', 'artificial-intelligence'] },
  { slug: 'sports', title: 'Sports', viewAllSlug: 'sports', sourceSlugs: ['sports'] },
  { slug: 'entertainment', title: 'Entertainment', viewAllSlug: 'entertainment', sourceSlugs: ['entertainment', 'movies-television'] },
  { slug: 'science', title: 'Science', viewAllSlug: 'science', sourceSlugs: ['science', 'space'] }
] as const;
