import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Colors } from '@/constants/Colors';
import { Spacing } from '@/constants/Styles';

interface ArtistCardProps {
    artist: {
        name: string;
        image?: string;
        monthlyListeners: number;
    };
    onPress?: () => void;
}

export default function ArtistCard({ artist, onPress }: ArtistCardProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    const formatListeners = (count: number) => {
        if (count >= 1000000) {
            return `${(count / 1000000).toFixed(1)}M`;
        } else if (count >= 1000) {
            return `${(count / 1000).toFixed(1)}K`;
        }
        return count.toString();
    };

    const getInitials = (name: string) => {
        const words = name.split(' ');
        if (words.length >= 2) {
            return `${words[0][0]}${words[1][0]}`.toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    const getColorFromName = (name: string) => {
        const colorPalette = ['#FF6B35', '#4ECDC4', '#95E1D3', '#F38181', '#AA96DA', '#FCBAD3', '#FFD93D', '#6BCF7F'];
        const index = name.length % colorPalette.length;
        return colorPalette[index];
    };

    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <View style={styles.imageContainer}>
                {artist.image ? (
                    <Image
                        source={{ uri: artist.image }}
                        style={styles.image}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={[styles.image, styles.placeholder, { backgroundColor: getColorFromName(artist.name) }]}>
                        <Text style={styles.initials}>{getInitials(artist.name)}</Text>
                    </View>
                )}
            </View>
            <View style={styles.info}>
                <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
                    {artist.name}
                </Text>
                <Text style={[styles.listeners, { color: colors.textSecondary }]} numberOfLines={1}>
                    {formatListeners(artist.monthlyListeners)} monthly listeners
                </Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: Spacing.sm,
        paddingHorizontal: Spacing.md,
    },
    imageContainer: {
        marginRight: Spacing.md,
    },
    image: {
        width: 56,
        height: 56,
        borderRadius: 28,
    },
    placeholder: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    initials: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    listeners: {
        fontSize: 13,
    },
});
