import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    useColorScheme,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Spacing, BorderRadius } from '@/constants/Styles';
import { searchSongs } from '@/services/youtube/music';
import { Song } from '@/types/music';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/services/firebase/config';
import { TABLES } from '@/services/firebase/schema';
import SongCard from '@/components/cards/SongCard';
import ArtistCard from '@/components/cards/ArtistCard';
import QuickPickItem from '@/components/QuickPickItem';

const POPULAR_SEARCHES_QUERIES = [
    'Afro Beats',
    'A Million Dreams',
    'RnB',
    'Jazz',
    'Pop',
];

const SUGGESTED_ARTISTS = [
    { name: 'Ed Sheeran', monthlyListeners: 85000000 },
    { name: 'Burna Boy', monthlyListeners: 42000000 },
    { name: 'Davido', monthlyListeners: 38000000 },
    { name: 'Wizkid', monthlyListeners: 35000000 },
    { name: 'Rema', monthlyListeners: 28000000 },
    { name: 'Asake', monthlyListeners: 25000000 },
    { name: 'Shallipopi', monthlyListeners: 12000000 },
    { name: 'Tems', monthlyListeners: 18000000 },
    { name: 'Ayra Starr', monthlyListeners: 15000000 },
    { name: 'Omah Lay', monthlyListeners: 14000000 },
];

export default function SearchScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const { user } = useAuth();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Song[]>([]);
    const [recentSearches, setRecentSearches] = useState<string[]>([]);
    const [popularSongs, setPopularSongs] = useState<Song[]>([]);
    const [loading, setLoading] = useState(false);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        loadPopularSearches();
        if (user) {
            loadRecentSearches();
        }
    }, [user]);

    const loadPopularSearches = async () => {
        try {
            // Load one popular search query to get songs
            const songs = await searchSongs(POPULAR_SEARCHES_QUERIES[0]);
            setPopularSongs(songs.slice(0, 10));
        } catch (error) {
            console.error('Failed to load popular searches:', error);
        }
    };

    const loadRecentSearches = async () => {
        try {
            const { data, error } = await supabase
                .from(TABLES.SEARCH_HISTORY)
                .select('query')
                .eq('user_id', user?.id)
                .order('searched_at', { ascending: false })
                .limit(5);

            if (!error && data) {
                const uniqueQueries = [...new Set(data.map(item => item.query))];
                setRecentSearches(uniqueQueries);
            }
        } catch (error) {
            console.error('Failed to load recent searches:', error);
        }
    };

    const saveSearchToHistory = async (searchQuery: string) => {
        if (!user || !searchQuery.trim()) return;

        try {
            await supabase.from(TABLES.SEARCH_HISTORY).insert({
                user_id: user.id,
                query: searchQuery,
                searched_at: new Date().toISOString(),
            });
            loadRecentSearches();
        } catch (error) {
            console.error('Failed to save search:', error);
        }
    };

    const handleSearch = async (searchQuery: string) => {
        if (!searchQuery.trim()) {
            setResults([]);
            setIsSearching(false);
            return;
        }

        setLoading(true);
        setIsSearching(true);
        try {
            const songs = await searchSongs(searchQuery);
            setResults(songs);
            saveSearchToHistory(searchQuery);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (query) {
                handleSearch(query);
            } else {
                setIsSearching(false);
                setResults([]);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [query]);

    const handleQuickSearch = (searchQuery: string) => {
        setQuery(searchQuery);
    };

    const clearSearch = () => {
        setQuery('');
        setResults([]);
        setIsSearching(false);
    };

    const handleArtistPress = (artistName: string) => {
        setQuery(artistName);
    };

    const renderSearchResults = () => (
        <FlatList
            data={results}
            renderItem={({ item }) => (
                <QuickPickItem
                    song={item}
                    plays={Math.floor(Math.random() * 10000000)}
                    onPress={() => console.log('Play song:', item.title)}
                    onOptionsPress={() => console.log('Options:', item.title)}
                />
            )}
            keyExtractor={(item) => item.videoId}
            contentContainerStyle={styles.resultsList}
        />
    );

    const renderPreSearchContent = () => (
        <ScrollView style={styles.preSearchContent}>
            {/* Popular Searches */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Popular Searches
                </Text>
                <FlatList
                    horizontal
                    data={popularSongs}
                    renderItem={({ item }) => <SongCard song={item} />}
                    keyExtractor={(item) => item.videoId}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizontalList}
                />
            </View>

            {/* Recent Searches */}
            {recentSearches.length > 0 && (
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                        Recent Searches
                    </Text>
                    {recentSearches.map((search, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.recentItem, { borderBottomColor: colors.border }]}
                            onPress={() => handleQuickSearch(search)}
                        >
                            <Feather name="clock" size={18} color={colors.textSecondary} />
                            <Text style={[styles.recentText, { color: colors.text }]}>
                                {search}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* Suggested Artists */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    Suggested Artists
                </Text>
                {SUGGESTED_ARTISTS.map((artist, index) => (
                    <ArtistCard
                        key={index}
                        artist={artist}
                        onPress={() => handleArtistPress(artist.name)}
                    />
                ))}
            </View>
        </ScrollView>
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <View style={[styles.searchBar, { backgroundColor: colors.backgroundSecondary }]}>
                    <Feather name="search" size={20} color={colors.textSecondary} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text }]}
                        placeholder="Search for songs, artists..."
                        placeholderTextColor={colors.textTertiary}
                        value={query}
                        onChangeText={setQuery}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />
                    {query.length > 0 && (
                        <TouchableOpacity onPress={clearSearch}>
                            <Feather name="x-circle" size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Content */}
            {loading ? (
                <View style={styles.centered}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                        Searching...
                    </Text>
                </View>
            ) : isSearching && results.length > 0 ? (
                renderSearchResults()
            ) : isSearching && results.length === 0 ? (
                <View style={styles.centered}>
                    <Feather name="search" size={64} color={colors.textTertiary} />
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                        No results found
                    </Text>
                    <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
                        Try searching with different keywords
                    </Text>
                </View>
            ) : (
                renderPreSearchContent()
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    searchContainer: {
        padding: Spacing.md,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 48,
        borderRadius: BorderRadius.xl,
        paddingHorizontal: Spacing.md,
        gap: Spacing.sm,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
    },
    preSearchContent: {
        flex: 1,
    },
    section: {
        marginBottom: Spacing.xl,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        paddingHorizontal: Spacing.md,
        marginBottom: Spacing.md,
    },
    horizontalList: {
        paddingHorizontal: Spacing.md,
    },
    recentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
        borderBottomWidth: 1,
    },
    recentText: {
        fontSize: 16,
    },
    resultsList: {
        padding: Spacing.md,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: Spacing.md,
    },
    loadingText: {
        fontSize: 16,
        marginTop: Spacing.sm,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        marginTop: Spacing.md,
    },
    emptySubtext: {
        fontSize: 14,
    },
});
