import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    useColorScheme,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors } from '@/constants/Colors';
import { Spacing, BorderRadius } from '@/constants/Styles';

const { width } = Dimensions.get('window');

export default function WelcomeScreen() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={[colors.primary, colors.secondary, colors.background]}
                style={styles.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
            >
                <View style={styles.content}>
                    {/* Logo/Title */}
                    <View style={styles.header}>
                        <Text style={styles.logo}>🎵</Text>
                        <Text style={styles.title}>VanillaPlay</Text>
                    </View>

                    {/* Main Message */}
                    <View style={styles.messageContainer}>
                        <Text style={styles.mainText}>Enjoy Vanilla Play on us!</Text>
                        <Text style={styles.subText}>Bill on us.</Text>

                        <View style={styles.priceContainer}>
                            <Text style={styles.currency}>NGN</Text>
                            <Text style={styles.price}>0</Text>
                            <Text style={styles.period}>/month</Text>
                        </View>
                    </View>

                    {/* Features */}
                    <View style={styles.features}>
                        <View style={styles.feature}>
                            <View style={styles.checkCircle}>
                                <Feather name="check" size={20} color="#FFFFFF" />
                            </View>
                            <Text style={styles.featureText}>Ad-free music in the Vanilla Play app</Text>
                        </View>
                        <View style={styles.feature}>
                            <View style={styles.checkCircle}>
                                <Feather name="check" size={20} color="#FFFFFF" />
                            </View>
                            <Text style={styles.featureText}>Background Play</Text>
                        </View>
                        <View style={styles.feature}>
                            <View style={styles.checkCircle}>
                                <Feather name="check" size={20} color="#FFFFFF" />
                            </View>
                            <Text style={styles.featureText}>Downloads</Text>
                        </View>
                    </View>

                    {/* CTA Button */}
                    <TouchableOpacity
                        style={styles.ctaButton}
                        onPress={() => router.push('/auth/signup')}
                    >
                        <Text style={styles.ctaText}>Start Listening</Text>
                        <Feather name="arrow-right" size={20} color="#FFFFFF" />
                    </TouchableOpacity>

                    {/* Sign In Link */}
                    <TouchableOpacity
                        style={styles.signInLink}
                        onPress={() => router.push('/auth/login')}
                    >
                        <Text style={styles.signInText}>Already have an account? Sign In</Text>
                    </TouchableOpacity>
                </View>
            </LinearGradient>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        flex: 1,
    },
    content: {
        flex: 1,
        padding: Spacing.xl,
        justifyContent: 'space-between',
    },
    header: {
        alignItems: 'center',
        marginTop: Spacing.xxl,
    },
    logo: {
        fontSize: 64,
        marginBottom: Spacing.sm,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    messageContainer: {
        alignItems: 'center',
        marginVertical: Spacing.xxl,
    },
    mainText: {
        fontSize: 28,
        fontWeight: '700',
        color: '#FFFFFF',
        textAlign: 'center',
        marginBottom: Spacing.sm,
    },
    subText: {
        fontSize: 20,
        color: '#FFFFFF',
        opacity: 0.9,
        marginBottom: Spacing.xl,
    },
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginBottom: Spacing.xl,
    },
    currency: {
        fontSize: 24,
        fontWeight: '600',
        color: '#FFFFFF',
        marginRight: Spacing.xs,
    },
    price: {
        fontSize: 72,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    period: {
        fontSize: 20,
        color: '#FFFFFF',
        opacity: 0.8,
        marginLeft: Spacing.xs,
    },
    features: {
        gap: Spacing.lg,
    },
    feature: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    checkCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    featureText: {
        fontSize: 18,
        color: '#FFFFFF',
        fontWeight: '500',
    },
    ctaButton: {
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        height: 56,
        borderRadius: BorderRadius.full,
        justifyContent: 'center',
        alignItems: 'center',
        gap: Spacing.sm,
        marginTop: Spacing.xl,
    },
    ctaText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#FF6B35',
    },
    signInLink: {
        alignItems: 'center',
        marginTop: Spacing.md,
    },
    signInText: {
        fontSize: 14,
        color: '#FFFFFF',
        opacity: 0.9,
    },
});
