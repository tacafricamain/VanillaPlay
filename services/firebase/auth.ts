import { supabase } from './config';
import { TABLES, UserPreferences } from './schema';

/**
 * Sign up a new user with email and password
 */
export const signUp = async (
    email: string,
    password: string,
    displayName: string
) => {
    try {
        // Create user in Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    display_name: displayName,
                },
            },
        });

        if (authError) throw authError;
        if (!authData.user) throw new Error('Failed to create user');

        // Create user profile in database
        const defaultPreferences: UserPreferences = {
            theme: 'auto',
            audio_quality: 'high',
            download_quality: 'medium',
            autoplay: true,
            notifications: true,
        };

        const { error: profileError } = await supabase
            .from(TABLES.USERS)
            .insert({
                id: authData.user.id,
                email: authData.user.email,
                display_name: displayName,
                photo_url: null,
                preferences: defaultPreferences,
                created_at: new Date().toISOString(),
                last_login: new Date().toISOString(),
            });

        if (profileError) throw profileError;

        return authData;
    } catch (error: any) {
        throw new Error(error.message || 'Failed to sign up');
    }
};

/**
 * Sign in an existing user with email and password
 */
export const signIn = async (email: string, password: string) => {
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) throw error;

        // Update last login time
        if (data.user) {
            await supabase
                .from(TABLES.USERS)
                .update({ last_login: new Date().toISOString() })
                .eq('id', data.user.id);
        }

        return data;
    } catch (error: any) {
        throw new Error(error.message || 'Failed to sign in');
    }
};

/**
 * Sign out the current user
 */
export const signOut = async (): Promise<void> => {
    try {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    } catch (error: any) {
        throw new Error(error.message || 'Failed to sign out');
    }
};

/**
 * Send password reset email
 */
export const resetPassword = async (email: string): Promise<void> => {
    try {
        const { error } = await supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
    } catch (error: any) {
        throw new Error(error.message || 'Failed to send password reset email');
    }
};

/**
 * Get current user
 */
export const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
};

/**
 * Get user data from database
 */
export const getUserData = async (userId: string) => {
    try {
        // Use maybeSingle to avoid errors when the result cannot be coerced
        // to a single JSON object (for example, when the query returns
        // an unexpected array or null). This is more tolerant and lets us
        // handle the result safely.
        const { data, error } = await supabase
            .from(TABLES.USERS)
            .select('*')
            .eq('id', userId)
            .maybeSingle();

        if (error) throw error;
        return data ?? null;
    } catch (error: any) {
        throw new Error(error.message || 'Failed to get user data');
    }
};

/**
 * Update user profile
 */
export const updateUserProfile = async (
    userId: string,
    updates: Partial<{ display_name: string; photo_url: string }>
): Promise<void> => {
    try {
        const { error } = await supabase
            .from(TABLES.USERS)
            .update(updates)
            .eq('id', userId);

        if (error) throw error;
    } catch (error: any) {
        throw new Error(error.message || 'Failed to update profile');
    }
};
