const express = require('express');
const ytdl = require('ytdl-core');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());

app.get('/api/audio/:videoId', async (req, res) => {
  const { videoId } = req.params;
  if (!videoId) return res.status(400).json({ error: 'Missing videoId' });

  try {
    const info = await ytdl.getInfo(videoId);
    const audioFormats = ytdl.filterFormats(info.formats, 'audioonly');
    if (!audioFormats || audioFormats.length === 0) {
      return res.status(404).json({ error: 'No audio formats available' });
    }

    // Choose a high quality audio format (first available)
    const bestAudio = audioFormats[0];

    // Respond with the direct URL and an expiration timestamp (6 hours)
    const response = {
      url: bestAudio.url,
      expiresAt: Date.now() + 6 * 60 * 60 * 1000,
      mimeType: bestAudio.mimeType || null,
    };

    res.json(response);
  } catch (err) {
    console.error('Error fetching audio for', videoId, err && err.message ? err.message : err);
    res.status(500).json({ error: 'Failed to retrieve audio' });
  }
});

app.listen(PORT, () => {
  console.log(`VanillaPlay audio server listening on http://localhost:${PORT}`);
});
