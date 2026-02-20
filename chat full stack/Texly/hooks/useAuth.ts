import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter, useSegments } from 'expo-router';

export function useAuth() {
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const segments = useSegments();

    useEffect(() => {
        checkToken();
    }, []);

    const checkToken = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('token');
            setToken(storedToken);
        } catch (e) {
            console.error('Failed to fetch token', e);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (isLoading) return;

        const inAuthGroup = segments[0] === '(tabs)';

        if (!token && inAuthGroup) {
            // Redirect to login if not authenticated and trying to access tabs
            // router.replace('/(tabs)/home');
        } else if (token && segments[0] !== '(tabs)') {
            // Redirect to tabs if authenticated and on splash or login
            // router.replace('/(tabs)/index'); // Optional: usually keep user on login if they want to logout
        }
    }, [token, isLoading, segments]);

    const login = async (newToken: string) => {
        await AsyncStorage.setItem('token', newToken);
        setToken(newToken);
    };

    const logout = async () => {
        await AsyncStorage.removeItem('token');
        setToken(null);
        router.replace('/');
    };

    return { token, isLoading, login, logout };
}
