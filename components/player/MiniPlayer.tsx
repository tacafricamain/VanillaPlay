import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Styles';
import { usePlayer } from '@/context/PlayerContext';
import { router } from 'expo-router';

export default function MiniPlayer() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const { currentSong, isPlaying, pause, resume } = usePlayer();

    if (!currentSong) return null;

    const handlePlayPause = () => {
        if (isPlaying) {
            pause();
        } else {
            resume();
        }
    };

    const handlePress = () => {
        // Navigate to full player
        router.push('/player');
    };

    return (
        <TouchableOpacity
            style={[styles.container, { backgroundColor: colors.card }]}
            onPress={handlePress}
            activeOpacity={0.9}
        >
            <Image
                source={{ uri: currentSong.thumbnail?.replace('w60-h60', 'w300-h300') }}
                style={styles.cover}
            />
            <View style={styles.info}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                    {currentSong.title}
                </Text>
                <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
                    {currentSong.artist}
                </Text>
            </View>
            <TouchableOpacity
                style={styles.playButton}
                onPress={handlePlayPause}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
                <Feather
                    name={isPlaying ? 'pause' : 'play'}
                    size={24}
                    color={colors.text}
                />
            </TouchableOpacity>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255, 255, 255, 0.1)',
    },
    cover: {
        width: 48,
        height: 48,
        borderRadius: 6,
        marginRight: Spacing.md,
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 2,
    },
    artist: {
        fontSize: 12,
    },
    playButton: {
        padding: Spacing.sm,
    },
});
