// YouTube Music API Type Definitions

export interface Song {
    videoId: string;
    title: string;
    artist: string;
    album?: string;
    duration?: number; // in seconds
    thumbnail?: string;
    thumbnails?: Thumbnail[];
}

export interface Thumbnail {
    url: string;
    width: number;
    height: number;
}

export interface Artist {
    browseId: string;
    name: string;
    thumbnails?: Thumbnail[];
}

export interface Album {
    browseId: string;
    title: string;
    artist: string;
    year?: string;
    thumbnails?: Thumbnail[];
}

export interface Playlist {
    browseId: string;
    title: string;
    description?: string;
    trackCount?: number;
    thumbnails?: Thumbnail[];
}

export interface SearchResult {
    songs: Song[];
    artists: Artist[];
    albums: Album[];
    playlists: Playlist[];
}

export interface StreamingInfo {
    url: string;
    mimeType: string;
    bitrate: number;
    quality: string;
}
