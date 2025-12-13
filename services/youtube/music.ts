import { Song } from '@/types/music';

const API_URL = process.env.EXPO_PUBLIC_AUDIO_API_URL || 'http://192.168.1.9:4000';

/**
 * Search for songs using backend YouTube Music API
 */
export async function searchSongs(query: string): Promise<Song[]> {
    try {
        console.log(`[YTMusic] Searching for: ${query}`);

        const response = await fetch(`${API_URL}/api/search?q=${encodeURIComponent(query)}`);

        if (!response.ok) {
            throw new Error(`Search failed: ${response.status}`);
        }

        const data = await response.json();
        console.log(`[YTMusic] Found ${data.songs?.length || 0} results`);

        return data.songs || [];
    } catch (error) {
        console.error('[YTMusic] Search error:', error);
        // Fallback to mock data if API fails
        return getMockSongs(query);
    }
}

/**
 * Fallback mock data if API unavailable
 */
function getMockSongs(query: string): Song[] {
    return Array.from({ length: 5 }, (_, i) => ({
        videoId: `${query.replace(/\s+/g, '-').toLowerCase()}-${i + 1}`,
        title: `${query} - Song ${i + 1}`,
        artist: `Artist ${i + 1}`,
        thumbnail: 'https://via.placeholder.com/300',
        duration: 180 + i * 10,
    }));
}

/**
 * Get recommended songs
 */
export async function getRecommendations(): Promise<Song[]> {
    return searchSongs('Popular Songs 2024');
}

/**
 * Get trending songs
 */
export async function getTrending(): Promise<Song[]> {
    return searchSongs('Top Hits 2024');
}

/**
 * Search for artist songs
 */
export async function searchArtist(artistName: string): Promise<Song[]> {
    return searchSongs(`${artistName} songs`);
}
