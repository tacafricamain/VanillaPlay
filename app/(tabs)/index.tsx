import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    useColorScheme,
    ScrollView,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import { Colors } from '@/constants/Colors';
import { usePlayer } from '@/context/PlayerContext';
import { searchSongs, getRecommendations } from '@/services/youtube/music';
import { Song } from '@/types/music';
import SectionCarousel from '@/components/home/SectionCarousel';
import QuickPickItem from '@/components/QuickPickItem';

export default function HomeScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const { playSong } = usePlayer();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [trendingSongs, setTrendingSongs] = useState<Song[]>([]);
    const [recommendedSongs, setRecommendedSongs] = useState<Song[]>([]);
    const [quickPicks, setQuickPicks] = useState<Song[]>([]);
    const [edSheeranPlaylist, setEdSheeranPlaylist] = useState<Song[]>([]);
    const [davidoPlaylist, setDavidoPlaylist] = useState<Song[]>([]);
    const [burnaBoyPlaylist, setBurnaBoyPlaylist] = useState<Song[]>([]);
    const [shallipopiPlaylist, setShallipopiPlaylist] = useState<Song[]>([]);
    const [longListen, setLongListen] = useState<Song[]>([]);

    useEffect(() => {
        loadHomeData();
    }, []);

    const loadHomeData = async () => {
        try {
            setLoading(true);

            // Load all sections
            const [
                trending,
                recommended,
                picks,
                edSheeran,
                davido,
                burnaBoy,
                shallipopi,
                longListenSongs,
            ] = await Promise.all([
                searchSongs('Top Hits 2024'),
                getRecommendations(),
                searchSongs('Quick Picks'),
                searchSongs('Ed Sheeran'),
                searchSongs('Davido'),
                searchSongs('Burna Boy'),
                searchSongs('Shallipopi'),
                searchSongs('Long Listen'),
            ]);

            setTrendingSongs(trending.slice(0, 10));
            setRecommendedSongs(recommended.slice(0, 10));
            setQuickPicks(picks.slice(0, 5));
            setEdSheeranPlaylist(edSheeran.slice(0, 10));
            setDavidoPlaylist(davido.slice(0, 10));
            setBurnaBoyPlaylist(burnaBoy.slice(0, 10));
            setShallipopiPlaylist(shallipopi.slice(0, 10));
            setLongListen(longListenSongs.slice(0, 10));
        } catch (error) {
            console.error('Failed to load home data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await loadHomeData();
        setRefreshing(false);
    };

    const handleSongPress = async (song: Song) => {
        try {
            await playSong(song);
        } catch (error) {
            console.error('Failed to play song:', error);
        }
    };

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.text }]}>
                    Loading music...
                </Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            refreshControl={
                <RefreshControl
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    tintColor={colors.primary}
                />
            }
        >
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>VanillaPlay</Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    Discover amazing music
                </Text>
            </View>

            {/* Quick Picks */}
            {quickPicks.length > 0 && (
                <View style={styles.quickPicksSection}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                        Quick Picks
                    </Text>
                    {quickPicks.map((song) => (
                        <QuickPickItem
                            key={song.videoId}
                            song={song}
                            onPress={() => handleSongPress(song)}
                        />
                    ))}
                </View>
            )}

            {/* Trending */}
            <SectionCarousel
                title="Trending Now"
                songs={trendingSongs}
                onSongPress={handleSongPress}
            />

            {/* Recommended */}
            <SectionCarousel
                title="Recommended for You"
                songs={recommendedSongs}
                onSongPress={handleSongPress}
            />

            {/* Featured Playlists */}
            <SectionCarousel
                title="Ed Sheeran"
                songs={edSheeranPlaylist}
                onSongPress={handleSongPress}
            />

            <SectionCarousel
                title="Davido"
                songs={davidoPlaylist}
                onSongPress={handleSongPress}
            />

            <SectionCarousel
                title="Burna Boy"
                songs={burnaBoyPlaylist}
                onSongPress={handleSongPress}
            />

            <SectionCarousel
                title="Shallipopi"
                songs={shallipopiPlaylist}
                onSongPress={handleSongPress}
            />

            {/* Long Listen */}
            <SectionCarousel
                title="Long Listen"
                songs={longListen}
                onSongPress={handleSongPress}
            />

            <View style={styles.footer} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
    },
    header: {
        padding: 20,
        paddingTop: 60,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 16,
    },
    quickPicksSection: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    footer: {
        height: 100,
    },
});
