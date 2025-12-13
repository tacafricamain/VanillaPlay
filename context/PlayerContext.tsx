import React, { createContext, useContext, useState, useEffect } from 'react';
import TrackPlayer, {
    State,
    Event,
    useTrackPlayerEvents,
    useProgress,
    RepeatMode,
    Capability
} from 'react-native-track-player';
import { Song } from '@/types/music';
import { getAudioStreamUrl, isAudioUrlExpired, AudioStreamInfo } from '@/services/youtube/audio';

interface PlayerContextType {
    currentSong: Song | null;
    isPlaying: boolean;
    progress: number;
    duration: number;
    queue: Song[];
    currentIndex: number;
    playSong: (song: Song) => Promise<void>;
    pause: () => Promise<void>;
    resume: () => Promise<void>;
    skipNext: () => Promise<void>;
    skipPrevious: () => Promise<void>;
    seek: (position: number) => Promise<void>;
    addToQueue: (song: Song) => void;
    clearQueue: () => void;
    setQueue: (songs: Song[], startIndex?: number) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

export function PlayerProvider({ children }: { children: React.ReactNode }) {
    const [currentSong, setCurrentSong] = useState<Song | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [queue, setQueueState] = useState<Song[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlayerReady, setIsPlayerReady] = useState(false);

    // Use RNTP's built-in progress hook
    const { position, duration } = useProgress();

    // Setup player on mount
    useEffect(() => {
        setupPlayer();
        return () => {
            TrackPlayer.reset();
        };
    }, []);

    const setupPlayer = async () => {
        try {
            await TrackPlayer.setupPlayer();

            await TrackPlayer.updateOptions({
                capabilities: [
                    Capability.Play,
                    Capability.Pause,
                    Capability.SkipToNext,
                    Capability.SkipToPrevious,
                    Capability.SeekTo,
                ],
                compactCapabilities: [
                    Capability.Play,
                    Capability.Pause,
                    Capability.SkipToNext,
                ],
                notificationCapabilities: [
                    Capability.Play,
                    Capability.Pause,
                    Capability.SkipToNext,
                    Capability.SkipToPrevious,
                ],
            });

            setIsPlayerReady(true);
            console.log('[Player] Setup complete');
        } catch (error) {
            console.error('[Player] Setup failed:', error);
        }
    };

    // Listen to playback state changes
    useTrackPlayerEvents([Event.PlaybackState], async (event) => {
        const state = await TrackPlayer.getState();
        setIsPlaying(state === State.Playing);
    });

    // Listen to track changes
    useTrackPlayerEvents([Event.PlaybackTrackChanged], async (event) => {
        if (event.type === Event.PlaybackTrackChanged && event.track !== undefined) {
            const track = await TrackPlayer.getTrack(event.track);
            if (track) {
                // Find the song in our queue
                const song = queue.find(s => s.videoId === track.id);
                if (song) {
                    setCurrentSong(song);
                    setCurrentIndex(event.track);
                }
            }
        }
    });

    // Listen to playback errors
    useTrackPlayerEvents([Event.PlaybackError], async (event) => {
        console.error('[Player] Playback error event:', event);
        alert(`Playback error: ${JSON.stringify(event)}`);
    });

    // Listen to playback state for debugging
    useTrackPlayerEvents([Event.PlaybackState], async (event) => {
        const state = await TrackPlayer.getState();
        console.log('[Player] Playback state changed:', state);
        setIsPlaying(state === State.Playing);
    });

    const playSong = async (song: Song) => {
        if (!isPlayerReady) {
            console.warn('[Player] Player not ready yet');
            alert('Player is initializing... Please wait a moment and try again.');
            return;
        }

        try {
            console.log('[Player] Playing song:', song.title);
            console.log('[Player] Video ID:', song.videoId);

            // Get audio stream URL
            const streamInfo = await getAudioStreamUrl(song.videoId);
            console.log('[Player] Got stream info:', streamInfo ? 'Success' : 'Failed');

            if (!streamInfo || !streamInfo.url) {
                console.error('[Player] Failed to get audio URL');
                alert('Failed to load audio for this song. Please try another.');
                return;
            }

            console.log('[Player] Audio URL:', streamInfo.url.substring(0, 100) + '...');

            // Reset player and add new track
            await TrackPlayer.reset();
            console.log('[Player] Player reset');

            const track = {
                id: song.videoId,
                url: streamInfo.url,
                title: song.title,
                artist: song.artist || 'Unknown Artist',
                artwork: song.thumbnail?.replace('w60-h60', 'w500-h500'),
                duration: song.duration || 0,
            };

            console.log('[Player] Adding track:', track.title);
            await TrackPlayer.add(track);
            console.log('[Player] Track added successfully');

            console.log('[Player] Starting playback...');
            await TrackPlayer.play();
            console.log('[Player] Play command sent');

            setCurrentSong(song);
            setQueueState([song]);
            setCurrentIndex(0);
            setIsPlaying(true);
        } catch (error) {
            console.error('[Player] Failed to play song:', error);
            alert(`Playback error: ${error.message}`);
        }
    };

    const pause = async () => {
        await TrackPlayer.pause();
        setIsPlaying(false);
    };

    const resume = async () => {
        await TrackPlayer.play();
        setIsPlaying(true);
    };

    const skipNext = async () => {
        try {
            await TrackPlayer.skipToNext();
        } catch (error) {
            console.log('[Player] No next track');
        }
    };

    const skipPrevious = async () => {
        try {
            await TrackPlayer.skipToPrevious();
        } catch (error) {
            console.log('[Player] No previous track');
        }
    };

    const seek = async (positionInSeconds: number) => {
        await TrackPlayer.seekTo(positionInSeconds);
    };

    const addToQueue = (song: Song) => {
        setQueueState((prev) => [...prev, song]);
    };

    const clearQueue = () => {
        TrackPlayer.reset();
        setQueueState([]);
        setCurrentIndex(0);
        setCurrentSong(null);
    };

    const setQueue = async (songs: Song[], startIndex: number = 0) => {
        if (!isPlayerReady || songs.length === 0) return;

        try {
            await TrackPlayer.reset();

            // Get audio URLs for all songs
            const tracksPromises = songs.map(async (song) => {
                const streamInfo = await getAudioStreamUrl(song.videoId);
                return {
                    id: song.videoId,
                    url: streamInfo?.url || '',
                    title: song.title,
                    artist: song.artist || 'Unknown Artist',
                    artwork: song.thumbnail?.replace('w60-h60', 'w500-h500'),
                    duration: song.duration || 0,
                };
            });

            const tracks = await Promise.all(tracksPromises);
            const validTracks = tracks.filter(t => t.url);

            if (validTracks.length > 0) {
                await TrackPlayer.add(validTracks);
                await TrackPlayer.skip(startIndex);
                await TrackPlayer.play();

                setQueueState(songs);
                setCurrentIndex(startIndex);
                setCurrentSong(songs[startIndex]);
            }
        } catch (error) {
            console.error('[Player] Failed to set queue:', error);
        }
    };

    const value: PlayerContextType = {
        currentSong,
        isPlaying,
        progress: position,
        duration,
        queue,
        currentIndex,
        playSong,
        pause,
        resume,
        skipNext,
        skipPrevious,
        seek,
        addToQueue,
        clearQueue,
        setQueue,
    };

    return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
    const context = useContext(PlayerContext);
    if (context === undefined) {
        throw new Error('usePlayer must be used within a PlayerProvider');
    }
    return context;
}
