import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Styles';
import { Song } from '@/types/music';

interface SongCardProps {
    song: Song;
    onPress?: () => void;
}

export default function SongCard({ song, onPress }: SongCardProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    // Get higher quality thumbnail
    const getHighQualityThumbnail = (url?: string) => {
        if (!url) return url;
        // Replace size parameters with higher quality
        return url.replace(/w\d+-h\d+/, 'w500-h500');
    };

    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            {song.thumbnail ? (
                <Image
                    source={{ uri: getHighQualityThumbnail(song.thumbnail) }}
                    style={styles.image}
                    resizeMode="cover"
                />
            ) : (
                <View style={[styles.image, { backgroundColor: colors.backgroundSecondary }]}>
                    <Feather name="music" size={32} color={colors.textTertiary} />
                </View>
            )}
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
                {song.title}
            </Text>
            <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
                {song.artist}
            </Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        width: 160,
        marginRight: Spacing.md,
    },
    image: {
        width: 160,
        height: 160,
        borderRadius: 8,
        marginBottom: Spacing.sm,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    artist: {
        fontSize: 12,
    },
});
