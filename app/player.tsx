import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TouchableOpacity,
    useColorScheme,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Styles';
import { usePlayer } from '@/context/PlayerContext';

const { width } = Dimensions.get('window');

export default function PlayerScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const { currentSong, isPlaying, progress, duration, pause, resume, skipNext, skipPrevious } = usePlayer();

    if (!currentSong) {
        router.back();
        return null;
    }

    const handlePlayPause = () => {
        if (isPlaying) {
            pause();
        } else {
            resume();
        }
    };

    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    };

    const progressPercent = duration > 0 ? (progress / duration) * 100 : 0;

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
                    <Feather name="chevron-down" size={28} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Now Playing</Text>
                <TouchableOpacity style={styles.headerButton}>
                    <Feather name="more-vertical" size={24} color={colors.text} />
                </TouchableOpacity>
            </View>

            {/* Album Art */}
            <View style={styles.artworkContainer}>
                <Image
                    source={{ uri: currentSong.thumbnail?.replace('w60-h60', 'w500-h500') }}
                    style={styles.artwork}
                />
            </View>

            {/* Song Info */}
            <View style={styles.infoContainer}>
                <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
                    {currentSong.title}
                </Text>
                <Text style={[styles.artist, { color: colors.textSecondary }]} numberOfLines={1}>
                    {currentSong.artist}
                </Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { backgroundColor: colors.backgroundSecondary }]}>
                    <View
                        style={[
                            styles.progressFill,
                            { width: `${progressPercent}%`, backgroundColor: colors.primary },
                        ]}
                    />
                </View>
                <View style={styles.timeContainer}>
                    <Text style={[styles.time, { color: colors.textSecondary }]}>
                        {formatTime(progress)}
                    </Text>
                    <Text style={[styles.time, { color: colors.textSecondary }]}>
                        {formatTime(duration)}
                    </Text>
                </View>
            </View>

            {/* Controls */}
            <View style={styles.controls}>
                <TouchableOpacity style={styles.controlButton}>
                    <Feather name="shuffle" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.controlButton} onPress={skipPrevious}>
                    <Feather name="skip-back" size={32} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.playButton} onPress={handlePlayPause}>
                    <Feather
                        name={isPlaying ? 'pause' : 'play'}
                        size={36}
                        color="#FFFFFF"
                    />
                </TouchableOpacity>
                <TouchableOpacity style={styles.controlButton} onPress={skipNext}>
                    <Feather name="skip-forward" size={32} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.controlButton}>
                    <Feather name="repeat" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
            </View>

            {/* Bottom Actions */}
            <View style={styles.bottomActions}>
                <TouchableOpacity style={styles.actionButton}>
                    <Feather name="list" size={24} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton}>
                    <Feather name="heart" size={24} color={colors.text} />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
    },
    headerButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    artworkContainer: {
        alignItems: 'center',
        marginTop: Spacing.xl,
        marginBottom: Spacing.xl,
    },
    artwork: {
        width: width - 80,
        height: width - 80,
        borderRadius: 12,
    },
    infoContainer: {
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.xl,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        marginBottom: Spacing.xs,
        textAlign: 'center',
    },
    artist: {
        fontSize: 16,
        textAlign: 'center',
    },
    progressContainer: {
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.xl,
    },
    progressBar: {
        height: 4,
        borderRadius: 2,
        marginBottom: Spacing.sm,
    },
    progressFill: {
        height: '100%',
        borderRadius: 2,
    },
    timeContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    time: {
        fontSize: 12,
    },
    controls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.lg,
        marginBottom: Spacing.xl,
    },
    controlButton: {
        padding: Spacing.sm,
    },
    playButton: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#FF6B35',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        paddingHorizontal: Spacing.xl,
    },
    actionButton: {
        padding: Spacing.md,
    },
});
