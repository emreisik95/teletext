// RSS Feed Configuration for Teletext
// Curated list of reliable Turkish news RSS feeds

export interface RSSFeedConfig {
    name: string;
    url: string;
    category: 'news' | 'turkiye' | 'dunya' | 'ekonomi' | 'spor' | 'egitim' | 'teknoloji' | 'yasam';
}

// News feeds - multiple sources for redundancy
export const RSS_FEEDS: Record<string, RSSFeedConfig[]> = {
    // General news (Page 101)
    guncel: [
        { name: 'NTV Gündem', url: 'https://www.ntv.com.tr/gundem.rss', category: 'news' },
        { name: 'Sabah Gündem', url: 'https://www.sabah.com.tr/rss/gundem.xml', category: 'news' },
        { name: 'CNN Türk', url: 'https://www.cnnturk.com/feed/rss/all/news', category: 'news' },
    ],

    // Turkey news (Page 102)
    turkiye: [
        { name: 'NTV Türkiye', url: 'https://www.ntv.com.tr/turkiye.rss', category: 'turkiye' },
        { name: 'Hurriyet Gündem', url: 'http://www.hurriyet.com.tr/rss/gundem', category: 'turkiye' },
        { name: 'CNN Türk Türkiye', url: 'https://www.cnnturk.com/feed/rss/turkiye/news', category: 'turkiye' },
    ],

    // World news (Page 110)
    dunya: [
        { name: 'NTV Dünya', url: 'https://www.ntv.com.tr/dunya.rss', category: 'dunya' },
        { name: 'Sabah Dünya', url: 'https://www.sabah.com.tr/rss/dunya.xml', category: 'dunya' },
        { name: 'CNN Türk Dünya', url: 'https://www.cnnturk.com/feed/rss/dunya/news', category: 'dunya' },
    ],

    // Economy news (Page 120)
    ekonomi: [
        { name: 'NTV Ekonomi', url: 'https://www.ntv.com.tr/ekonomi.rss', category: 'ekonomi' },
        { name: 'Sabah Ekonomi', url: 'https://www.sabah.com.tr/rss/ekonomi.xml', category: 'ekonomi' },
        { name: 'CNN Türk Ekonomi', url: 'https://www.cnnturk.com/feed/rss/ekonomi/news', category: 'ekonomi' },
    ],

    // Sports news (Page 300+)
    spor: [
        { name: 'NTV Spor', url: 'https://www.ntv.com.tr/spor.rss', category: 'spor' },
        { name: 'Sabah Spor', url: 'https://www.sabah.com.tr/rss/spor.xml', category: 'spor' },
        { name: 'CNN Türk Spor', url: 'https://www.cnnturk.com/feed/rss/spor/news', category: 'spor' },
        { name: 'A Haber Spor', url: 'https://www.ahaber.com.tr/rss/spor.xml', category: 'spor' },
    ],

    // Education news (Page 405)
    egitim: [
        { name: 'NTV Eğitim', url: 'https://www.ntv.com.tr/egitim.rss', category: 'egitim' },
        { name: 'Milliyet Eğitim', url: 'http://www.milliyet.com.tr/rss/rssNew/egitimRss.xml', category: 'egitim' },
        { name: 'Yeniakit Eğitim', url: 'https://www.yeniakit.com.tr/rss/haber/egitim', category: 'egitim' },
    ],

    // Technology news
    teknoloji: [
        { name: 'NTV Teknoloji', url: 'https://www.ntv.com.tr/teknoloji.rss', category: 'teknoloji' },
        { name: 'Sabah Teknoloji', url: 'https://www.sabah.com.tr/rss/teknoloji.xml', category: 'teknoloji' },
    ],

    // Lifestyle news
    yasam: [
        { name: 'NTV Yaşam', url: 'https://www.ntv.com.tr/yasam.rss', category: 'yasam' },
        { name: 'Sabah Yaşam', url: 'https://www.sabah.com.tr/rss/yasam.xml', category: 'yasam' },
    ],
};

// Map page numbers to RSS feed categories
export const PAGE_TO_FEED_MAP: Record<number, keyof typeof RSS_FEEDS> = {
    101: 'guncel',
    102: 'turkiye',
    110: 'dunya',
    120: 'ekonomi',
    300: 'spor',
    312: 'spor',
    405: 'egitim',
};

// Cache TTL in milliseconds (5 minutes)
export const CACHE_TTL = 5 * 60 * 1000;

// Maximum items to fetch per category
export const MAX_ITEMS_PER_FEED = 10;
