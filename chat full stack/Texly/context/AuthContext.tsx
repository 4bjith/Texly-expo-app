import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { baseUrl } from '../api/baseUrl';

interface AuthContextType {
    user: any;
    token: string | null;
    loading: boolean;
    getMe: () => Promise<void>;
    login: (token: string) => Promise<void>;
    logout: () => Promise<void>;
    setUser: (user: any) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<any>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        loadAuth();
    }, []);

    const loadAuth = async () => {
        try {
            const storedToken = await AsyncStorage.getItem('token');
            if (storedToken) {
                setToken(storedToken);
                await fetchUserDetails(storedToken);
            }
        } catch (e) {
            console.error("Failed to load auth", e);
        } finally {
            setLoading(false);
        }
    };

    const fetchUserDetails = async (authToken: string) => {
        try {
            const response = await fetch(`${baseUrl}/users/me`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`
                },
            });
            const data = await response.json();
            if (data?.success) {
                setUser(data.user);
            } else if (data?.message === "Invalid token.") {
                await logout();
            }
        } catch (error) {
            console.log("Fetch user error:", error);
        }
    };

    const getMe = async () => {
        const authToken = await AsyncStorage.getItem("token");
        if (authToken) {
            await fetchUserDetails(authToken);
        }
    };

    const login = async (newToken: string) => {
        await AsyncStorage.setItem('token', newToken);
        setToken(newToken);
        await fetchUserDetails(newToken);
    };

    const logout = async () => {
        await AsyncStorage.removeItem('token');
        setToken(null);
        setUser(null);
        router.replace('/');
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, getMe, login, logout, setUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
