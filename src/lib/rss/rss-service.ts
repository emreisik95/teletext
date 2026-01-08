import Parser from 'rss-parser';
import { RSS_FEEDS, CACHE_TTL, MAX_ITEMS_PER_FEED, type RSSFeedConfig } from './rss-config';

// RSS item interface
export interface RSSNewsItem {
    title: string;
    description: string;
    link: string;
    pubDate: string;
    source: string;
}

// Cache entry interface
interface CacheEntry {
    items: RSSNewsItem[];
    timestamp: number;
}

// In-memory cache
const cache: Map<string, CacheEntry> = new Map();

// RSS Parser instance
const parser = new Parser({
    timeout: 5000,
    headers: {
        'User-Agent': 'TelegunRSS/1.0',
        'Accept': 'application/rss+xml, application/xml, text/xml',
    },
});

// Normalize Turkish characters for teletext display
function normalizeText(text: string): string {
    if (!text) return '';

    // Remove HTML tags
    let cleaned = text.replace(/<[^>]*>/g, '');

    // Decode HTML entities
    cleaned = cleaned
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&nbsp;/g, ' ');

    // Trim and normalize whitespace
    cleaned = cleaned.replace(/\s+/g, ' ').trim();

    return cleaned;
}

// Truncate text for teletext display (max 38 chars per line)
function truncateForTeletext(text: string, maxLength: number = 36): string {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength - 3) + '...';
}

// Fetch RSS feed with error handling
async function fetchFeed(feedConfig: RSSFeedConfig): Promise<RSSNewsItem[]> {
    try {
        const feed = await parser.parseURL(feedConfig.url);

        return feed.items.slice(0, MAX_ITEMS_PER_FEED).map(item => ({
            title: normalizeText(item.title || 'Başlık yok'),
            description: normalizeText(item.contentSnippet || item.content || item.description || ''),
            link: item.link || '',
            pubDate: item.pubDate || new Date().toISOString(),
            source: feedConfig.name,
        }));
    } catch (error) {
        console.error(`Error fetching RSS feed ${feedConfig.name}:`, error);
        return [];
    }
}

// Get news items for a category with caching
export async function getNewsForCategory(category: keyof typeof RSS_FEEDS): Promise<RSSNewsItem[]> {
    const cacheKey = category;
    const cached = cache.get(cacheKey);

    // Return cached data if valid
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.items;
    }

    const feeds = RSS_FEEDS[category];
    if (!feeds || feeds.length === 0) {
        return [];
    }

    // Try each feed in order until we get results
    const allItems: RSSNewsItem[] = [];

    for (const feedConfig of feeds) {
        try {
            const items = await fetchFeed(feedConfig);
            allItems.push(...items);

            // If we have enough items, stop fetching
            if (allItems.length >= MAX_ITEMS_PER_FEED) {
                break;
            }
        } catch (error) {
            console.error(`Failed to fetch ${feedConfig.name}, trying next...`);
        }
    }

    // Deduplicate by title and sort by date
    const uniqueItems = Array.from(
        new Map(allItems.map(item => [item.title, item])).values()
    ).sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

    // Limit results
    const limitedItems = uniqueItems.slice(0, MAX_ITEMS_PER_FEED);

    // Update cache
    cache.set(cacheKey, {
        items: limitedItems,
        timestamp: Date.now(),
    });

    return limitedItems;
}

// Format news items for teletext display
export interface TeletextNewsItem {
    title: string;
    description: string;
    source: string;
}

export async function getTeletextNews(category: keyof typeof RSS_FEEDS): Promise<TeletextNewsItem[]> {
    const items = await getNewsForCategory(category);

    return items.map(item => ({
        title: truncateForTeletext(item.title, 37),
        description: item.description,
        source: item.source.split(' ')[0], // Short source name
    }));
}

// Pre-populate cache for common categories (call on server startup)
export async function warmCache(): Promise<void> {
    const categories: (keyof typeof RSS_FEEDS)[] = ['guncel', 'spor', 'egitim'];

    await Promise.all(
        categories.map(category =>
            getNewsForCategory(category).catch(error =>
                console.error(`Failed to warm cache for ${category}:`, error)
            )
        )
    );
}

// Clear cache (useful for debugging)
export function clearCache(): void {
    cache.clear();
}
