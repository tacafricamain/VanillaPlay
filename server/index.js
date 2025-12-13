const express = require('express');
const ytdl = require('@distube/ytdl-core');
const cors = require('cors');
const YTMusic = require('ytmusic-api');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());

// Initialize YouTube Music API
let ytmusic = null;
async function initYTMusic() {
  if (!ytmusic) {
    ytmusic = new YTMusic();
    await ytmusic.initialize();
    console.log('[YTMusic] API initialized');
  }
  return ytmusic;
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// YouTube Music search endpoint
app.get('/api/search', async (req, res) => {
  const { q } = req.query;

  if (!q) {
    return res.status(400).json({ error: 'Missing search query parameter "q"' });
  }

  try {
    console.log(`[YTMusic] Searching for: ${q}`);

    const api = await initYTMusic();
    const results = await api.search(q, 'song');

    // Format results to match our Song type
    const songs = results.map(item => ({
      videoId: item.videoId || item.id,
      title: item.name || item.title,
      artist: item.artist?.name || item.artists?.[0]?.name || 'Unknown Artist',
      thumbnail: item.thumbnails?.[0]?.url || item.thumbnails?.[item.thumbnails?.length - 1]?.url || '',
      duration: item.duration || 0,
    }));

    console.log(`[YTMusic] Found ${songs.length} results for "${q}"`);
    res.json({ songs });

  } catch (error) {
    console.error('[YTMusic] Search error:', error.message);
    res.status(500).json({
      error: 'Search failed',
      details: error.message
    });
  }
});

app.get('/api/audio/:videoId', async (req, res) => {
  const { videoId } = req.params;
  if (!videoId) return res.status(400).json({ error: 'Missing videoId' });

  try {
    console.log(`[Audio API] Fetching audio for video: ${videoId}`);

    // Get video info with options to bypass YouTube restrictions
    const info = await ytdl.getInfo(videoId, {
      requestOptions: {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept-Language': 'en-US,en;q=0.9',
        }
      }
    });

    // Filter for audio-only formats
    const audioFormats = ytdl.filterFormats(info.formats, 'audioonly');

    if (!audioFormats || audioFormats.length === 0) {
      console.error(`[Audio API] No audio formats available for ${videoId}`);
      return res.status(404).json({ error: 'No audio formats available' });
    }

    // Sort by audio quality (bitrate) and get the best one
    const bestAudio = audioFormats.sort((a, b) => {
      const aBitrate = a.audioBitrate || 0;
      const bBitrate = b.audioBitrate || 0;
      return bBitrate - aBitrate;
    })[0];

    if (!bestAudio.url) {
      console.error(`[Audio API] No URL found for best audio format`);
      return res.status(500).json({ error: 'No playable URL found' });
    }

    console.log(`[Audio API] Successfully extracted audio URL for ${videoId}`);
    console.log(`[Audio API] Quality: ${bestAudio.audioBitrate}kbps, Format: ${bestAudio.mimeType}`);

    // Respond with the direct URL and an expiration timestamp (6 hours)
    const response = {
      url: bestAudio.url,
      expiresAt: Date.now() + 6 * 60 * 60 * 1000,
      mimeType: bestAudio.mimeType || null,
      quality: bestAudio.audioBitrate || null,
    };

    res.json(response);
  } catch (err) {
    console.error('[Audio API] Error fetching audio for', videoId);
    console.error('[Audio API] Error details:', err.message);

    // Provide more specific error messages
    if (err.message.includes('410')) {
      return res.status(410).json({
        error: 'Video unavailable or blocked by YouTube',
        details: 'YouTube may be blocking requests. Try updating ytdl-core or use a different video.'
      });
    }

    res.status(500).json({
      error: 'Failed to retrieve audio',
      details: err.message
    });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`VanillaPlay audio server listening on http://0.0.0.0:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Access from network: http://192.168.1.9:${PORT}/health`);
});
