import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Audio } from 'expo-av';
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
    const [progress, setProgress] = useState(0);
    const [duration, setDuration] = useState(0);
    const [queue, setQueueState] = useState<Song[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [audioStreamInfo, setAudioStreamInfo] = useState<AudioStreamInfo | null>(null);

    const soundRef = useRef<Audio.Sound | null>(null);
    const progressInterval = useRef<NodeJS.Timeout | null>(null);

    // Configure audio mode
    useEffect(() => {
        configureAudio();
        return () => {
            if (soundRef.current) {
                soundRef.current.unloadAsync();
            }
            if (progressInterval.current) {
                clearInterval(progressInterval.current);
            }
        };
    }, []);

    const configureAudio = async () => {
        try {
            await Audio.setAudioModeAsync({
                playsInSilentModeIOS: true,
                staysActiveInBackground: true,
                shouldDuckAndroid: true,
            });
        } catch (error) {
            console.error('Failed to configure audio:', error);
        }
    };

    const loadAndPlaySong = async (song: Song) => {
        try {
            if (!song) {
                console.error('loadAndPlaySong called with null/undefined song');
                return;
            }
            // Unload previous sound
            if (soundRef.current) {
                await soundRef.current.unloadAsync();
                soundRef.current = null;
            }

            // Check if we need to refresh the audio URL
            // Use a local variable for stream info to avoid reading stale state
            let streamInfo = audioStreamInfo;
            if (!streamInfo || isAudioUrlExpired(streamInfo.expiresAt)) {
                streamInfo = await getAudioStreamUrl(song.videoId);
                if (!streamInfo) {
                    console.error('Failed to get audio stream URL for videoId:', song.videoId);
                    return;
                }
                // persist for future checks
                setAudioStreamInfo(streamInfo);
            }

            // Ensure we have a valid URL
            if (!streamInfo || !streamInfo.url) {
                console.error('Audio stream info missing URL:', streamInfo);
                return;
            }

            // Create and load new sound using the resolved streamInfo
            const { sound } = await Audio.Sound.createAsync(
                { uri: streamInfo.url },
                { shouldPlay: true },
                onPlaybackStatusUpdate
            );

            soundRef.current = sound;
            setCurrentSong(song);
            setIsPlaying(true);

            // Start progress tracking
            startProgressTracking();
        } catch (error) {
            console.error('Failed to load and play song:', error);
            setIsPlaying(false);
        }
    };

    const onPlaybackStatusUpdate = (status: any) => {
        if (status.isLoaded) {
            setDuration(status.durationMillis || 0);
            setProgress(status.positionMillis || 0);
            setIsPlaying(status.isPlaying);

            // Handle playback completion
            if (status.didJustFinish) {
                skipNext();
            }
        }
    };

    const startProgressTracking = () => {
        if (progressInterval.current) {
            clearInterval(progressInterval.current);
        }

        progressInterval.current = setInterval(async () => {
            if (soundRef.current) {
                const status = await soundRef.current.getStatusAsync();
                if (status.isLoaded) {
                    setProgress(status.positionMillis);
                }
            }
        }, 1000);
    };

    const playSong = async (song: Song) => {
        await loadAndPlaySong(song);
    };

    const pause = async () => {
        if (soundRef.current) {
            await soundRef.current.pauseAsync();
            setIsPlaying(false);
        }
    };

    const resume = async () => {
        if (soundRef.current) {
            await soundRef.current.playAsync();
            setIsPlaying(true);
        }
    };

    const skipNext = async () => {
        if (currentIndex < queue.length - 1) {
            const nextIndex = currentIndex + 1;
            setCurrentIndex(nextIndex);
            await loadAndPlaySong(queue[nextIndex]);
        }
    };

    const skipPrevious = async () => {
        if (currentIndex > 0) {
            const prevIndex = currentIndex - 1;
            setCurrentIndex(prevIndex);
            await loadAndPlaySong(queue[prevIndex]);
        }
    };

    const seek = async (position: number) => {
        if (soundRef.current) {
            await soundRef.current.setPositionAsync(position);
            setProgress(position);
        }
    };

    const addToQueue = (song: Song) => {
        setQueueState((prev) => [...prev, song]);
    };

    const clearQueue = () => {
        setQueueState([]);
        setCurrentIndex(0);
    };

    const setQueue = (songs: Song[], startIndex: number = 0) => {
        setQueueState(songs);
        setCurrentIndex(startIndex);
        if (songs.length > 0) {
            loadAndPlaySong(songs[startIndex]);
        }
    };

    const value: PlayerContextType = {
        currentSong,
        isPlaying,
        progress,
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
