import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/Colors';
import { AuthProvider } from '@/context/AuthContext';
import { PlayerProvider } from '@/context/PlayerContext';

export default function RootLayout() {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    return (
        <AuthProvider>
            <PlayerProvider>
                <Stack
                    screenOptions={{
                        headerStyle: {
                            backgroundColor: colors.background,
                        },
                        headerTintColor: colors.text,
                        headerShadowVisible: false,
                    }}
                >
                    <Stack.Screen
                        name="index"
                        options={{
                            headerShown: false,
                            href: null
                        }}
                    />
                    <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                    <Stack.Screen
                        name="player"
                        options={{
                            headerShown: false,
                            presentation: 'modal',
                            animation: 'slide_from_bottom',
                        }}
                    />
                    <Stack.Screen
                        name="auth/login"
                        options={{
                            title: 'Login',
                            presentation: 'modal'
                        }}
                    />
                    <Stack.Screen
                        name="auth/signup"
                        options={{
                            title: 'Sign Up',
                            presentation: 'modal'
                        }}
                    />
                    <Stack.Screen
                        name="auth/onboarding"
                        options={{
                            title: 'Welcome',
                            headerShown: false,
                            presentation: 'modal'
                        }}
                    />
                </Stack>
            </PlayerProvider>
        </AuthProvider>
    );
}
