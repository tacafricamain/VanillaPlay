import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Spacing, BorderRadius } from '@/constants/Styles';
import { Song } from '@/types/music';

interface QuickPickItemProps {
    song: Song;
    plays?: number;
    onPress?: () => void;
    onOptionsPress?: () => void;
}

export default function QuickPickItem({ song, plays, onPress, onOptionsPress }: QuickPickItemProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
        >
            {song.thumbnail ? (
                <Image
                    source={{ uri: song.thumbnail.replace('w60-h60', 'w300-h300') }}
                    style={styles.cover}
                    resizeMode="cover"
                />
            ) : (
                <View style={[styles.cover, { backgroundColor: colors.backgroundSecondary }]}>
                    <Feather name="music" size={24} color={colors.textTertiary} />
                </View>
            )}

            <View style={styles.info}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                    {song.title}
                </Text>
                <View style={styles.meta}>
                    <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
                        {song.artist}
                    </Text>
                    {plays !== undefined && (
                        <Text style={[styles.plays, { color: colors.textTertiary }]}>
                            {' | '}
                            {plays >= 1000000
                                ? `${(plays / 1000000).toFixed(1)}M`
                                : plays >= 1000
                                    ? `${(plays / 1000).toFixed(1)}K`
                                    : plays}{' '}
                            plays
                        </Text>
                    )}
                </View>
            </View>

            <TouchableOpacity
                style={styles.optionsButton}
                onPress={(e) => {
                    e.stopPropagation();
                    onOptionsPress?.();
                }}
            >
                <Feather name="more-vertical" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.md,
        borderRadius: BorderRadius.md,
        marginBottom: -14,
    },
    cover: {
        width: 60,
        height: 60,
        borderRadius: 6,
        marginRight: Spacing.md,
        justifyContent: 'center',
        alignItems: 'center',
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    meta: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    artist: {
        fontSize: 14,
    },
    plays: {
        fontSize: 12,
    },
    optionsButton: {
        padding: Spacing.xxs,
    },
});
