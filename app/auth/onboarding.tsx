import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { Spacing, BorderRadius } from '@/constants/Styles';

export default function OnboardingScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    const handleGetStarted = () => {
        router.replace('/(tabs)');
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.content}>
                <Text style={[styles.emoji]}>🎵</Text>
                <Text style={[styles.title, { color: colors.text }]}>
                    Welcome to VanillaPlay!
                </Text>
                <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                    Your personalized music streaming experience awaits
                </Text>

                <View style={styles.features}>
                    <View style={styles.feature}>
                        <Text style={styles.featureEmoji}>🎧</Text>
                        <Text style={[styles.featureText, { color: colors.text }]}>
                            Stream millions of songs
                        </Text>
                    </View>
                    <View style={styles.feature}>
                        <Text style={styles.featureEmoji}>📚</Text>
                        <Text style={[styles.featureText, { color: colors.text }]}>
                            Create custom playlists
                        </Text>
                    </View>
                    <View style={styles.feature}>
                        <Text style={styles.featureEmoji}>❤️</Text>
                        <Text style={[styles.featureText, { color: colors.text }]}>
                            Save your favorites
                        </Text>
                    </View>
                    <View style={styles.feature}>
                        <Text style={styles.featureEmoji}>🔍</Text>
                        <Text style={[styles.featureText, { color: colors.text }]}>
                            Discover new music
                        </Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.button, { backgroundColor: colors.primary }]}
                    onPress={handleGetStarted}
                >
                    <Text style={styles.buttonText}>Get Started</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        padding: Spacing.xl,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emoji: {
        fontSize: 80,
        marginBottom: Spacing.lg,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        marginBottom: Spacing.sm,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        marginBottom: Spacing.xxl,
        textAlign: 'center',
    },
    features: {
        width: '100%',
        marginBottom: Spacing.xxl,
        gap: Spacing.lg,
    },
    feature: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    featureEmoji: {
        fontSize: 32,
    },
    featureText: {
        fontSize: 18,
        fontWeight: '500',
    },
    button: {
        width: '100%',
        height: 56,
        borderRadius: BorderRadius.lg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});
