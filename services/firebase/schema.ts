// Supabase Database Schema Definitions

export interface User {
    id: string;
    email: string;
    display_name: string;
    photo_url?: string;
    preferences: UserPreferences;
    created_at: string;
    last_login: string;
}

export interface UserPreferences {
    theme: 'light' | 'dark' | 'auto';
    audio_quality: 'low' | 'medium' | 'high';
    download_quality: 'low' | 'medium' | 'high';
    autoplay: boolean;
    notifications: boolean;
}

export interface Playlist {
    id: string;
    user_id: string;
    name: string;
    description: string;
    songs: string[]; // Array of YouTube Music song IDs
    cover_image?: string;
    is_public: boolean;
    created_at: string;
    updated_at: string;
}

export interface Favorite {
    id: string;
    user_id: string;
    song_id: string;
    song_title: string;
    song_artist: string;
    song_thumbnail?: string;
    added_at: string;
}

export interface ListeningHistory {
    id: string;
    user_id: string;
    song_id: string;
    song_title: string;
    song_artist: string;
    played_at: string;
    duration: number; // Duration played in seconds
    completed: boolean; // Whether the song was played to completion
}

export interface SearchHistory {
    id: string;
    user_id: string;
    query: string;
    searched_at: string;
}

// Table names (Supabase uses snake_case by convention)
export const TABLES = {
    USERS: 'users',
    PLAYLISTS: 'playlists',
    FAVORITES: 'favorites',
    LISTENING_HISTORY: 'listening_history',
    SEARCH_HISTORY: 'search_history',
} as const;
