export interface AudioStreamInfo {
    url: string;
    expiresAt: number;
}

// Mock audio URLs for testing
// In production, these would come from a backend service that extracts YouTube audio
const MOCK_AUDIO_URLS = [
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
];

/**
 * Get audio stream URL from YouTube video ID
 * 
 * NOTE: This is a mock implementation for development.
 * In production, you'll need to:
 * 1. Create a backend service (Node.js/Python) that uses ytdl-core or similar
 * 2. Call that backend API from here to get the actual YouTube audio URL
 * 3. Handle URL expiration and refresh
 */
export async function getAudioStreamUrl(videoId: string): Promise<AudioStreamInfo | null> {
    try {
        // Attempt to call local backend that extracts audio URLs
        // Backend URL can be configured via `EXPO_PUBLIC_AUDIO_API_URL` env var
        const apiBase = process.env.EXPO_PUBLIC_AUDIO_API_URL || 'http://localhost:4000';
        const resp = await fetch(`${apiBase}/api/audio/${encodeURIComponent(videoId)}`);
        if (!resp.ok) {
            console.warn(`[Audio] Backend returned ${resp.status}, falling back to mock`);
            throw new Error('Backend error');
        }

        const json = await resp.json();
        if (!json || !json.url) {
            console.warn('[Audio] Backend response missing url, falling back to mock', json);
            throw new Error('Invalid backend response');
        }

        return {
            url: json.url,
            expiresAt: json.expiresAt || (Date.now() + 6 * 60 * 60 * 1000),
        };
    } catch (error) {
        console.error('Failed to get audio stream URL from backend, using mock URLs:', error);

        // Fallback to mock audio URL so app still works in development
        const randomIndex = Math.floor(Math.random() * MOCK_AUDIO_URLS.length);
        const url = MOCK_AUDIO_URLS[randomIndex];
        const expiresAt = Date.now() + (6 * 60 * 60 * 1000);
        return { url, expiresAt };
    }
}

/**
 * Check if audio URL has expired
 */
export function isAudioUrlExpired(expiresAt: number): boolean {
    return Date.now() >= expiresAt;
}

/**
 * TODO: Implement real YouTube audio extraction
 * 
 * To implement real YouTube streaming:
 * 
 * 1. Create a backend API (e.g., Express.js server):
 *    ```javascript
 *    const express = require('express');
 *    const ytdl = require('ytdl-core');
 *    
 *    app.get('/api/audio/:videoId', async (req, res) => {
 *      const { videoId } = req.params;
 *      const info = await ytdl.getInfo(videoId);
 *      const audioFormats = ytdl.filterFormats(info.formats, 'audioonly');
 *      const bestAudio = audioFormats[0];
 *      res.json({ url: bestAudio.url, expiresAt: Date.now() + 21600000 });
 *    });
 *    ```
 * 
 * 2. Update this function to call your backend:
 *    ```typescript
 *    const response = await fetch(`https://your-backend.com/api/audio/${videoId}`);
 *    const data = await response.json();
 *    return data;
 *    ```
 */
