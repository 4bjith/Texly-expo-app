import { useState, useEffect } from "react";
import { useRouter } from "expo-router";
import { baseUrl } from "../api/baseUrl";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../context/AuthContext";
import { Alert } from "react-native";

export default function useAuthControll() {
    const router = useRouter();
    const { user, loading: authLoading, getMe, login: contextLogin, logout: contextLogout } = useAuth();

    const [messages, setMessages] = useState<any[]>([]);
    const [friends, setFriends] = useState<any[]>([]);
    const [friendRequests, setFriendRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const requestOtp = async (name: string, email: string) => {
        try {
            setLoading(true);
            const response = await fetch(`${baseUrl}/users/request-otp`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ name, email }),
            });
            const data = await response.json();
            if (data?.success) {
                router.push({
                    pathname: "/(tabs)/verifyOtp",
                    params: { email }
                });
            } else {
                Alert.alert("Error", data?.message || "Something went wrong");
            }
            console.log(data);
        } catch (error) {
            console.log(error);
            import("react-native").then(({ Alert }) => {
                Alert.alert("Error", "Network error. Please check your connection.");
            });
        } finally {
            setLoading(false);
        }
    };

    const verifyOtp = async (email: string, otp: string) => {
        try {
            setLoading(true);
            const response = await fetch(`${baseUrl}/users/verify-otp`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, otp }),
            });
            const data = await response.json();
            if (data?.success) {
                await contextLogin(data.token);
                router.replace("/");
            } else {
                import("react-native").then(({ Alert }) => {
                    Alert.alert("Error", data?.message || "Invalid OTP");
                });
            }
            console.log(data);
        } catch (error) {
            console.log(error);
            import("react-native").then(({ Alert }) => {
                Alert.alert("Error", "Failed to verify OTP. Please try again.");
            });
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = async (userId?: string) => {
        try {
            const token = await AsyncStorage.getItem("token");
            const url = (userId && userId.trim() !== "") ? `${baseUrl}/chat/?receiver_id=${userId}` : `${baseUrl}/chat/all`;
            const response = await fetch(url, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
            });
            const data = await response.json();
            if (data?.success) {
                setMessages(data.messages);
            }
        } catch (error) {
            console.log(error);
        }
    };

    const sendMessage = async (receiverId: string, message: string) => {
        try {
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${baseUrl}/chat/new`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ receiver_id: receiverId, message }),
            });
            const data = await response.json();
            if (data?.success) {
                fetchMessages(receiverId);
            }
        } catch (error) {
            console.log(error);
        }
    };

    const searchUser = async (username: string) => {
        try {
            setLoading(true);
            console.log(`Searching user: ${username} at ${baseUrl}`);
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${baseUrl}/users/search/find?username=${username}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
            });
            const data = await response.json();
            console.log("Search result:", data);
            return data;
        } catch (error) {
            console.error("Search error:", error);
            return { success: false, message: "Network error. Please check your connection." };
        } finally {
            setLoading(false);
        }
    };

    const sendFriendRequest = async (username: string) => {
        try {
            console.log(`Sending friend request to: ${username}`);
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${baseUrl}/friends/request`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ receiver_username: username }),
            });
            const data = await response.json();
            console.log("Friend request result:", data);
            return data;
        } catch (error) {
            console.error("Friend request error:", error);
            return { success: false, message: "Network error. Connection failed." };
        }
    };

    const fetchFriendRequests = async () => {
        try {
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${baseUrl}/friends/requests`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
            });
            const data = await response.json();
            if (data?.success) setFriendRequests(data.requests);
        } catch (error) {
            console.log(error);
        }
    };

    const acceptFriendRequest = async (requestId: number) => {
        try {
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${baseUrl}/friends/accept`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ request_id: requestId }),
            });
            const data = await response.json();
            if (data?.success) {
                fetchFriendRequests();
                fetchFriends();
            }
            return data;
        } catch (error) {
            console.log(error);
        }
    };

    const fetchFriends = async () => {
        try {
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${baseUrl}/friends/list`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
            });
            const data = await response.json();
            if (data?.success) setFriends(data.friends);
        } catch (error) {
            console.log(error);
        }
    };

    const updateProfile = async (formData: any) => {
        try {
            setLoading(true);
            const token = await AsyncStorage.getItem("token");
            const response = await fetch(`${baseUrl}/users/`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(formData),
            });
            const data = await response.json();
            if (data?.success) await getMe();
            return data;
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    return {
        requestOtp, verifyOtp, fetchMessages, sendMessage,
        searchUser, sendFriendRequest, fetchFriends, fetchFriendRequests, acceptFriendRequest,
        getMe, updateProfile,
        logout: contextLogout,
        messages, friends, friendRequests, loading, user, authLoading
    };
}