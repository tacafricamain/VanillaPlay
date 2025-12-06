import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
    TouchableOpacity,
    FlatList,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Styles';
import { useAuth } from '@/context/AuthContext';
import { usePlayer } from '@/context/PlayerContext';
import { searchSongs, getRecommendations } from '@/services/youtube/music';
import { Song } from '@/types/music';
import SectionCarousel from '@/components/home/SectionCarousel';
import QuickPickItem from '@/components/QuickPickItem';
import SongOptionsMenu from '@/components/SongOptionsMenu';
import WelcomeScreen from '@/components/WelcomeScreen';
import { supabase } from '@/services/firebase/config';
import { TABLES } from '@/services/firebase/schema';

const GENRES = [
    { id: '1', name: 'Pop', emoji: '🎤', query: 'pop music' },
    { id: '2', name: 'Rock', emoji: '🎸', query: 'rock music' },
    { id: '3', name: 'Hip Hop', emoji: '🎧', query: 'hip hop music' },
    { id: '4', name: 'Jazz', emoji: '🎷', query: 'jazz music' },
    { id: '5', name: 'Classical', emoji: '🎹', query: 'classical music' },
    { id: '6', name: 'Electronic', emoji: '🎛️', query: 'electronic music' },
    { id: '7', name: 'R&B', emoji: '💿', query: 'rnb music' },
    { id: '8', name: 'Country', emoji: '🤠', query: 'country music' },
];

export default function HomeScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const { user, isAuthenticated } = useAuth();
    const { playSong } = usePlayer();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [trendingSongs, setTrendingSongs] = useState<Song[]>([]);
    const [recommendedSongs, setRecommendedSongs] = useState<Song[]>([]);
    const [quickPicks, setQuickPicks] = useState<Song[]>([]);
    const [recentlyPlayed, setRecentlyPlayed] = useState<Song[]>([]);
    const [edSheeranPlaylist, setEdSheeranPlaylist] = useState<Song[]>([]);
    const [davidoPlaylist, setDavidoPlaylist] = useState<Song[]>([]);
    const [burnaBoyPlaylist, setBurnaBoyPlaylist] = useState<Song[]>([]);
    const [shallipopiPlaylist, setShallipopiPlaylist] = useState<Song[]>([]);
    const [longListen, setLongListen] = useState<Song[]>([]);
    const [selectedSong, setSelectedSong] = useState<Song | null>(null);
    const [optionsVisible, setOptionsVisible] = useState(false);

    useEffect(() => {
        if (isAuthenticated) {
            loadHomeData();
        }
    }, [user, isAuthenticated]);

    const loadHomeData = async () => {
        try {
            setLoading(true);

            // Load trending songs
            const trending = await searchSongs('Top Hits 2024');
            setTrendingSongs(trending.slice(0, 10));

            // Load recommended songs
            const recommended = await getRecommendations();
            setRecommendedSongs(recommended.slice(0, 10));

            // Load personalized quick picks
            await loadPersonalizedQuickPicks();

            // Load recently played if user is authenticated
            if (user) {
                await loadRecentlyPlayed();
            }

            // Load featured playlists and long listen
            await loadFeaturedPlaylists();
            await loadLongListen();
        } catch (error) {
            console.error('Failed to load home data:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadRecentlyPlayed = async () => {
        if (!user) return;

        try {
            const { data, error } = await supabase
                .from(TABLES.LISTENING_HISTORY)
                .select('*')
                .eq('user_id', user.id)
                .order('played_at', { ascending: false })
                .limit(10);

            if (!error && data) {
                const songs: Song[] = data.map(item => ({
                    videoId: item.song_id,
                    title: item.song_title,
                    artist: item.song_artist,
                }));
                setRecentlyPlayed(songs);
            }
        } catch (error) {
            console.error('Failed to load recently played:', error);
        }
    };

    const loadPersonalizedQuickPicks = async () => {
        if (!user) return;

        try {
            // Get user's listening history and favorites
            const { data: historyData } = await supabase
                .from(TABLES.LISTENING_HISTORY)
                .select('song_id, song_title, song_artist')
                .eq('user_id', user.id)
                .order('played_at', { ascending: false })
                .limit(20);

            const { data: favoritesData } = await supabase
                .from(TABLES.FAVORITES)
                .select('song_id, song_title, song_artist')
                .eq('user_id', user.id)
                .limit(20);

            // If user has history or favorites, use them for personalization
            if ((historyData && historyData.length > 0) || (favoritesData && favoritesData.length > 0)) {
                // Combine history and favorites
                const userSongs = [
                    ...(historyData || []).map(item => ({
                        videoId: item.song_id,
                        title: item.song_title,
                        artist: item.song_artist,
                    })),
                    ...(favoritesData || []).map(item => ({
                        videoId: item.song_id,
                        title: item.song_title,
                        artist: item.song_artist,
                    })),
                ];

                // Get unique songs
                const uniqueSongs = Array.from(
                    new Map(userSongs.map(song => [song.videoId, song])).values()
                );

                // Mix with some fresh recommendations
                const recommendations = await getRecommendations();
                const mixed = [...uniqueSongs.slice(0, 10), ...recommendations.slice(0, 10)];

                setQuickPicks(mixed.slice(0, 15)); // 3 groups of 5
            } else {
                // New user - load default picks from Pop, Country, and Afrobeat
                const popSongs = await searchSongs('Pop music');
                const countrySongs = await searchSongs('Country music');
                const afrobeatSongs = await searchSongs('Afrobeat music');

                const defaultPicks = [
                    ...popSongs.slice(0, 5),
                    ...countrySongs.slice(0, 5),
                    ...afrobeatSongs.slice(0, 5),
                ];

                setQuickPicks(defaultPicks);
            }
        } catch (error) {
            console.error('Failed to load personalized quick picks:', error);
            // Fallback to default picks
            const fallbackSongs = await searchSongs('Popular Songs');
            setQuickPicks(fallbackSongs.slice(0, 15));
        }
    };

    const loadFeaturedPlaylists = async () => {
        try {
            // Load featured artist playlists
            const edSheeran = await searchSongs('Ed Sheeran');
            setEdSheeranPlaylist(edSheeran.slice(0, 10));

            const davido = await searchSongs('Davido');
            setDavidoPlaylist(davido.slice(0, 10));

            const burnaBoy = await searchSongs('Burna Boy');
            setBurnaBoyPlaylist(burnaBoy.slice(0, 10));

            const shallipopi = await searchSongs('Shallipopi');
            setShallipopiPlaylist(shallipopi.slice(0, 10));
        } catch (error) {
            console.error('Failed to load featured playlists:', error);
        }
    };

    const loadLongListen = async () => {
        try {
            // Load long-form content (albums, extended mixes, etc.)
            const longContent = await searchSongs('full album');
            setLongListen(longContent.slice(0, 15)); // 3 groups of 5
        } catch (error) {
            console.error('Failed to load long listen:', error);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await loadHomeData();
        setRefreshing(false);
    };

    const handleSongPress = (song: Song) => {
        playSong(song);
    };

    const handleOptionsPress = (song: Song) => {
        setSelectedSong(song);
        setOptionsVisible(true);
    };

    const handleGenrePress = (query: string) => {
        router.push('/search');
        // TODO: Pass query to search screen
    };

    // Show welcome screen if not authenticated
    if (!isAuthenticated) {
        return <WelcomeScreen />;
    }

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, { backgroundColor: '#000000' }]}>
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                        Loading your music...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.greeting}>Welcome back,</Text>
                        <Text style={styles.userName}>
                            {user?.user_metadata?.display_name || 'Music Lover'}
                        </Text>
                    </View>
                    <View style={styles.headerIcons}>
                        <TouchableOpacity style={styles.iconButton}>
                            <Feather name="bell" size={22} color="#FFFFFF" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => router.push('/search')}
                        >
                            <Feather name="search" size={22} color="#FFFFFF" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.profileButton}>
                            <Text style={styles.profileInitial}>
                                {user?.user_metadata?.display_name?.charAt(0).toUpperCase() || 'U'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Genres */}
                <View style={styles.genresSection}>
                    <FlatList
                        horizontal
                        data={GENRES}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.genreChip}
                                onPress={() => handleGenrePress(item.query)}
                            >
                                <Text style={styles.genreName}>{item.name}</Text>
                            </TouchableOpacity>
                        )}
                        keyExtractor={(item) => item.id}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.genresList}
                    />
                </View>

                {/* Quick Picks - Grouped by 5 */}
                <View style={styles.quickPicksSection}>
                    <Text style={[styles.sectionTitle, { paddingHorizontal: Spacing.md }]}>Quick Picks</Text>
                    <FlatList
                        horizontal
                        data={Array.from({ length: Math.ceil(quickPicks.length / 5) }, (_, i) => i)}
                        renderItem={({ item: groupIndex }) => (
                            <View style={styles.quickPickGroup}>
                                {quickPicks.slice(groupIndex * 5, (groupIndex + 1) * 5).map((song) => (
                                    <QuickPickItem
                                        key={song.videoId}
                                        song={song}
                                        plays={Math.floor(Math.random() * 10000000)}
                                        onPress={() => handleSongPress(song)}
                                        onOptionsPress={() => handleOptionsPress(song)}
                                    />
                                ))}
                            </View>
                        )}
                        keyExtractor={(item) => `group-${item}`}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.quickPicksList}
                        snapToInterval={340}
                        decelerationRate="fast"
                        pagingEnabled
                    />
                </View>

                {/* Recently Played */}
                {recentlyPlayed.length > 0 && (
                    <SectionCarousel
                        title="Recently Played"
                        icon="clock"
                        songs={recentlyPlayed}
                        onSongPress={handleSongPress}
                    />
                )}

                {/* Trending Now */}
                <SectionCarousel
                    title="Trending Now"
                    icon="trending-up"
                    songs={trendingSongs}
                    onSongPress={handleSongPress}
                />

                {/* Recommended for You */}
                <SectionCarousel
                    title="Recommended for You"
                    icon="heart"
                    songs={recommendedSongs}
                    onSongPress={handleSongPress}
                />

                {/* Ed Sheeran Playlist */}
                {edSheeranPlaylist.length > 0 && (
                    <SectionCarousel
                        title="Ed Sheeran"
                        icon="music"
                        songs={edSheeranPlaylist}
                        onSongPress={handleSongPress}
                    />
                )}

                {/* Davido Playlist */}
                {davidoPlaylist.length > 0 && (
                    <SectionCarousel
                        title="Davido"
                        icon="music"
                        songs={davidoPlaylist}
                        onSongPress={handleSongPress}
                    />
                )}

                {/* Burna Boy Playlist */}
                {burnaBoyPlaylist.length > 0 && (
                    <SectionCarousel
                        title="Burna Boy"
                        icon="music"
                        songs={burnaBoyPlaylist}
                        onSongPress={handleSongPress}
                    />
                )}

                {/* Shallipopi Playlist */}
                {shallipopiPlaylist.length > 0 && (
                    <SectionCarousel
                        title="Shallipopi"
                        icon="music"
                        songs={shallipopiPlaylist}
                        onSongPress={handleSongPress}
                    />
                )}

                {/* Long Listen - Grouped by 5 */}
                {longListen.length > 0 && (
                    <View style={styles.quickPicksSection}>
                        <Text style={[styles.sectionTitle, { paddingHorizontal: Spacing.md }]}>Long Listen</Text>
                        <FlatList
                            horizontal
                            data={Array.from({ length: Math.ceil(longListen.length / 5) }, (_, i) => i)}
                            renderItem={({ item: groupIndex }) => (
                                <View style={styles.quickPickGroup}>
                                    {longListen.slice(groupIndex * 5, (groupIndex + 1) * 5).map((song) => (
                                        <QuickPickItem
                                            key={song.videoId}
                                            song={song}
                                            plays={Math.floor(Math.random() * 10000000)}
                                            onPress={() => handleSongPress(song)}
                                            onOptionsPress={() => handleOptionsPress(song)}
                                        />
                                    ))}
                                </View>
                            )}
                            keyExtractor={(item) => `long-listen-${item}`}
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.quickPicksList}
                            snapToInterval={340}
                            decelerationRate="fast"
                            pagingEnabled
                        />
                    </View>
                )}

                <View style={styles.bottomSpacer} />
            </ScrollView>

            {/* Song Options Menu */}
            {selectedSong && (
                <SongOptionsMenu
                    visible={optionsVisible}
                    onClose={() => setOptionsVisible(false)}
                    songTitle={selectedSong.title}
                    songArtist={selectedSong.artist}
                    songCover={selectedSong.thumbnail}
                    onPlayNext={() => Alert.alert('Play Next', `Added "${selectedSong.title}" to play next`)}
                    onSaveToPlaylist={() => Alert.alert('Save to Playlist', 'Feature coming soon!')}
                    onShare={() => Alert.alert('Share', `Share "${selectedSong.title}"`)}
                    onAddToQueue={() => Alert.alert('Add to Queue', `Added "${selectedSong.title}" to queue`)}
                    onSaveToLibrary={() => Alert.alert('Save to Library', `Saved "${selectedSong.title}"`)}
                    onDownload={() => Alert.alert('Download', 'Feature coming soon!')}
                    onGoToAlbum={() => Alert.alert('Go to Album', 'Feature coming soon!')}
                    onGoToArtist={() => Alert.alert('Go to Artist', 'Feature coming soon!')}
                    onNotInterested={() => Alert.alert('Not Interested', `Removed "${selectedSong.title}"`)}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000',
    },
    scrollView: {
        flex: 1,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: Spacing.md,
    },
    loadingText: {
        fontSize: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: Spacing.md,
        paddingTop: Spacing.lg,
    },
    greeting: {
        fontSize: 14,
        color: '#FFFFFF',
        opacity: 0.8,
        marginBottom: 4,
    },
    userName: {
        fontSize: 20,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    headerIcons: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    iconButton: {
        width: 30,
        height: 30,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileButton: {
        width: 30,
        height: 30,
        borderRadius: 20,
        backgroundColor: '#FF6B35',
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileInitial: {
        fontSize: 16,
        fontWeight: '500',
        color: '#FFFFFF',
    },
    genresSection: {
        marginBottom: Spacing.xl,
    },
    genresList: {
        paddingHorizontal: Spacing.md,
        gap: Spacing.sm,
    },
    genreChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: 10,
        gap: Spacing.xs,
    },
    genreEmoji: {
        fontSize: 16,
    },
    genreName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    section: {
        marginBottom: Spacing.xl,
        paddingHorizontal: Spacing.md,
    },
    quickPicksSection: {
        marginBottom: Spacing.xl,
    },
    quickPicksList: {
        paddingHorizontal: Spacing.md,
    },
    quickPickGroup: {
        width: 340,
        marginRight: Spacing.xs,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: Spacing.md,
    },
    bottomSpacer: {
        height: 100,
    },
});
