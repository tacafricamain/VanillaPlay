import YTMusic from 'ytmusic-api';
import { Song, SearchResult, Artist, Album, Playlist } from '@/types/music';

// Initialize YouTube Music API
let ytmusic: YTMusic | null = null;

/**
 * Initialize the YouTube Music API
 */
export const initializeYTMusic = async (): Promise<void> => {
    try {
        if (!ytmusic) {
            ytmusic = new YTMusic();
            await ytmusic.initialize();
        }
    } catch (error) {
        console.error('Failed to initialize YouTube Music API:', error);
        throw error;
    }
};

/**
 * Ensure YouTube Music API is initialized
 */
const ensureInitialized = async (): Promise<YTMusic> => {
    if (!ytmusic) {
        await initializeYTMusic();
    }
    return ytmusic!;
};

/**
 * Search for songs, artists, albums, and playlists
 */
export const search = async (query: string): Promise<SearchResult> => {
    try {
        const api = await ensureInitialized();
        const results = await api.search(query);

        return {
            songs: results.content
                .filter((item: any) => item.type === 'SONG')
                .map((item: any) => ({
                    videoId: item.videoId,
                    title: item.name,
                    artist: item.artist?.name || 'Unknown Artist',
                    album: item.album?.name,
                    duration: item.duration,
                    thumbnail: item.thumbnails?.[0]?.url,
                    thumbnails: item.thumbnails,
                })),
            artists: results.content
                .filter((item: any) => item.type === 'ARTIST')
                .map((item: any) => ({
                    browseId: item.browseId,
                    name: item.name,
                    thumbnails: item.thumbnails,
                })),
            albums: results.content
                .filter((item: any) => item.type === 'ALBUM')
                .map((item: any) => ({
                    browseId: item.browseId,
                    title: item.name,
                    artist: item.artist?.name || 'Unknown Artist',
                    year: item.year,
                    thumbnails: item.thumbnails,
                })),
            playlists: results.content
                .filter((item: any) => item.type === 'PLAYLIST')
                .map((item: any) => ({
                    browseId: item.browseId,
                    title: item.name,
                    trackCount: item.trackCount,
                    thumbnails: item.thumbnails,
                })),
        };
    } catch (error) {
        console.error('Search failed:', error);
        throw new Error('Failed to search YouTube Music');
    }
};

/**
 * Search specifically for songs
 */
export const searchSongs = async (query: string): Promise<Song[]> => {
    try {
        const api = await ensureInitialized();
        const results = await api.searchSongs(query);

        return results.map((item: any) => ({
            videoId: item.videoId,
            title: item.name,
            artist: item.artist?.name || 'Unknown Artist',
            album: item.album?.name,
            duration: item.duration,
            thumbnail: item.thumbnails?.[0]?.url,
            thumbnails: item.thumbnails,
        }));
    } catch (error) {
        console.error('Song search failed:', error);
        throw new Error('Failed to search songs');
    }
};

/**
 * Get song details by video ID
 */
export const getSongDetails = async (videoId: string): Promise<Song | null> => {
    try {
        const api = await ensureInitialized();
        const song = await api.getSong(videoId);

        if (!song) return null;

        return {
            videoId: song.videoId,
            title: song.name,
            artist: song.artist?.name || 'Unknown Artist',
            album: song.album?.name,
            duration: song.duration,
            thumbnail: song.thumbnails?.[0]?.url,
            thumbnails: song.thumbnails,
        };
    } catch (error) {
        console.error('Failed to get song details:', error);
        return null;
    }
};

/**
 * Get artist details
 */
export const getArtist = async (browseId: string): Promise<Artist | null> => {
    try {
        const api = await ensureInitialized();
        const artist = await api.getArtist(browseId);

        if (!artist) return null;

        return {
            browseId: artist.browseId,
            name: artist.name,
            thumbnails: artist.thumbnails,
        };
    } catch (error) {
        console.error('Failed to get artist:', error);
        return null;
    }
};

/**
 * Get playlist details
 */
export const getPlaylist = async (browseId: string): Promise<any> => {
    try {
        const api = await ensureInitialized();
        const playlist = await api.getPlaylist(browseId);
        return playlist;
    } catch (error) {
        console.error('Failed to get playlist:', error);
        return null;
    }
};

/**
 * Get recommended/trending songs
 */
export const getRecommendations = async (): Promise<Song[]> => {
    try {
        // For now, return popular searches as recommendations
        // You can enhance this with actual recommendation logic
        const popularQueries = ['Top Hits', 'Trending Music', 'Popular Songs'];
        const randomQuery = popularQueries[Math.floor(Math.random() * popularQueries.length)];

        const songs = await searchSongs(randomQuery);
        return songs.slice(0, 20); // Return top 20
    } catch (error) {
        console.error('Failed to get recommendations:', error);
        return [];
    }
};

/**
 * Get streaming URL for a song
 * Note: This is a simplified version. In production, you'd need proper
 * YouTube video extraction which may require additional libraries
 */
export const getStreamingUrl = async (videoId: string): Promise<string> => {
    try {
        // Return YouTube video URL
        // In a real app, you'd extract the actual audio stream URL
        return `https://www.youtube.com/watch?v=${videoId}`;
    } catch (error) {
        console.error('Failed to get streaming URL:', error);
        throw new Error('Failed to get streaming URL');
    }
};
