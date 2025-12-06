import React from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    useColorScheme,
    TouchableOpacity,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Styles';
import { Song } from '@/types/music';
import SongCard from '@/components/cards/SongCard';

interface SectionCarouselProps {
    title: string;
    icon?: keyof typeof Feather.glyphMap;
    songs: Song[];
    onSeeAll?: () => void;
    onSongPress?: (song: Song) => void;
}

export default function SectionCarousel({
    title,
    icon,
    songs,
    onSeeAll,
    onSongPress,
}: SectionCarouselProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.titleContainer}>
                    {icon && <Feather name={icon} size={20} color={colors.primary} />}
                    <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                </View>
                {onSeeAll && (
                    <TouchableOpacity onPress={onSeeAll}>
                        <Text style={[styles.seeAll, { color: colors.primary }]}>See All</Text>
                    </TouchableOpacity>
                )}
            </View>
            <FlatList
                horizontal
                data={songs}
                renderItem={({ item }) => (
                    <SongCard song={item} onPress={() => onSongPress?.(item)} />
                )}
                keyExtractor={(item) => item.videoId}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.list}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: Spacing.xl,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        marginBottom: Spacing.md,
    },
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
    },
    seeAll: {
        fontSize: 14,
        fontWeight: '600',
    },
    list: {
        paddingHorizontal: Spacing.md,
    },
});
