import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Image,
    ActivityIndicator,
    Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import useAuthControll from "../../hooks/useAuthControll";
import { useRouter } from "expo-router";
import { baseUrl } from "../../api/baseUrl";

export default function Find() {
    const { colors } = useTheme();
    const {
        searchUser,
        sendFriendRequest,
        fetchFriendRequests,
        acceptFriendRequest,
        friendRequests,
        loading
    } = useAuthControll();
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState("");
    const [foundUser, setFoundUser] = useState<any>(null);
    const [sentLoading, setSentLoading] = useState(false);

    useEffect(() => {
        fetchFriendRequests();
    }, []);

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;

        const res = await searchUser(searchQuery.toLowerCase().trim());
        if (res?.success) {
            setFoundUser(res.user);
        } else {
            setFoundUser(null);
            Alert.alert("Search failed", res?.message || "No user matches this username.");
        }
    };

    const handleAddFriend = async () => {
        if (!foundUser || sentLoading) return;

        setSentLoading(true);
        const res = await sendFriendRequest(foundUser.username);
        setSentLoading(false);

        if (res?.success) {
            setFoundUser({ ...foundUser, relationship: 'pending_sent' });
            Alert.alert("Success", "Friend request sent!");
        } else {
            Alert.alert("Error", res?.message || "Failed to send request.");
        }
    };

    const handleAcceptRequest = async (requestId: number) => {
        const res = await acceptFriendRequest(requestId);
        if (res?.success) {
            Alert.alert("Success", "Friend request accepted!");
        } else {
            Alert.alert("Error", res?.message || "Failed to accept request.");
        }
    };

    const renderActionButton = () => {
        if (sentLoading) return <ActivityIndicator color="#FFF" />;

        switch (foundUser.relationship) {
            case 'friends':
                return (
                    <View style={[styles.statusBadge, { backgroundColor: colors.border }]}>
                        <Ionicons name="checkmark-circle" size={18} color={colors.subtext} />
                        <Text style={[styles.statusText, { color: colors.subtext }]}>Friends</Text>
                    </View>
                );
            case 'pending_sent':
                return (
                    <View style={[styles.statusBadge, { backgroundColor: colors.border }]}>
                        <Ionicons name="time-outline" size={18} color={colors.subtext} />
                        <Text style={[styles.statusText, { color: colors.subtext }]}>Pending</Text>
                    </View>
                );
            case 'pending_received':
                return (
                    <TouchableOpacity
                        style={[styles.addButton, { backgroundColor: colors.primary }]}
                        onPress={() => router.push("/(tabs)/settings")} // Or a dedicated requests page
                    >
                        <Ionicons name="people-outline" size={20} color="#FFF" />
                        <Text style={styles.addButtonText}>Accept</Text>
                    </TouchableOpacity>
                );
            default:
                return (
                    <TouchableOpacity
                        style={[styles.addButton, { backgroundColor: colors.primary }]}
                        onPress={handleAddFriend}
                    >
                        <Ionicons name="person-add" size={20} color="#FFF" />
                        <Text style={styles.addButtonText}>Add</Text>
                    </TouchableOpacity>
                );
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <Text style={[styles.title, { color: colors.text }]}>Add Friends</Text>
                <Text style={[styles.subtitle, { color: colors.subtext }]}>
                    Search by unique username (e.g. john_doe, user.123, dev@alpha)
                </Text>
            </View>

            <View style={styles.searchBox}>
                <View style={[styles.inputWrapper, { backgroundColor: colors.input, borderColor: colors.border }]}>
                    <Ionicons name="at" size={20} color={colors.subtext} />
                    <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder="username"
                        placeholderTextColor={colors.subtext}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        autoCapitalize="none"
                        autoCorrect={false}
                        onSubmitEditing={handleSearch}
                    />
                    <TouchableOpacity onPress={handleSearch} disabled={loading}>
                        {loading ? (
                            <ActivityIndicator size="small" color={colors.primary} />
                        ) : (
                            <Ionicons name="search" size={24} color={colors.primary} />
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            {foundUser ? (
                <View style={[styles.resultCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Image
                        source={{ uri: foundUser.profile_image ? `${baseUrl}/${foundUser.profile_image}` : `https://ui-avatars.com/api/?name=${foundUser.name}&background=random` }}
                        style={styles.avatar}
                    />
                    <View style={styles.userInfo}>
                        <Text style={[styles.userName, { color: colors.text }]}>{foundUser.name}</Text>
                        <Text style={[styles.userId, { color: colors.subtext }]}>@{foundUser.username}</Text>
                    </View>
                    {renderActionButton()}
                </View>
            ) : (
                friendRequests.length > 0 && (
                    <View style={styles.requestsSection}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Friend Requests ({friendRequests.length})</Text>
                        {friendRequests.map((req) => (
                            <View key={req.request_id} style={[styles.requestCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                <View style={styles.requestInfo}>
                                    <Image
                                        source={{ uri: req.profile_image ? `${baseUrl}/${req.profile_image}` : `https://ui-avatars.com/api/?name=${req.name}&background=random` }}
                                        style={styles.smallAvatar}
                                    />
                                    <View style={styles.userInfoSmall}>
                                        <Text style={[styles.userNameSmall, { color: colors.text }]}>{req.name}</Text>
                                        <Text style={[styles.userIdSmall, { color: colors.subtext }]}>@{req.username}</Text>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    style={[styles.acceptButton, { backgroundColor: colors.primary }]}
                                    onPress={() => handleAcceptRequest(req.request_id)}
                                >
                                    <Text style={styles.acceptButtonText}>Accept</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                )
            )}

            {!foundUser && friendRequests.length === 0 && !loading && searchQuery.length > 0 && (
                <View style={[styles.emptyState, { paddingTop: 40 }]}>
                    <Ionicons name="people-outline" size={80} color={colors.border} />
                    <Text style={[styles.emptyText, { color: colors.subtext }]}>
                        User not found
                    </Text>
                </View>
            )}

            {!foundUser && friendRequests.length === 0 && !loading && searchQuery.length === 0 && (
                <View style={styles.emptyState}>
                    <Ionicons name="people-outline" size={80} color={colors.border} />
                    <Text style={[styles.emptyText, { color: colors.subtext }]}>
                        Enter a username to find your friends
                    </Text>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        padding: 24,
    },
    title: {
        fontSize: 32,
        fontWeight: "bold",
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 20,
    },
    searchBox: {
        paddingHorizontal: 24,
        marginBottom: 30,
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 60,
    },
    input: {
        flex: 1,
        fontSize: 18,
        marginLeft: 10,
    },
    resultCard: {
        marginHorizontal: 24,
        padding: 20,
        borderRadius: 20,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
    },
    userInfo: {
        flex: 1,
        marginLeft: 15,
    },
    userName: {
        fontSize: 18,
        fontWeight: "bold",
    },
    userId: {
        fontSize: 14,
    },
    addButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
    },
    addButtonText: {
        color: "#FFF",
        fontWeight: "bold",
        marginLeft: 8,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 12,
    },
    statusText: {
        fontWeight: "bold",
        marginLeft: 6,
        fontSize: 14,
    },
    requestsSection: {
        paddingHorizontal: 24,
        marginTop: 10,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 15,
    },
    requestCard: {
        padding: 15,
        borderRadius: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        marginBottom: 12,
    },
    requestInfo: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    smallAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
    },
    userInfoSmall: {
        marginLeft: 12,
        flex: 1,
    },
    userNameSmall: {
        fontSize: 16,
        fontWeight: "bold",
    },
    userIdSmall: {
        fontSize: 13,
    },
    acceptButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 10,
    },
    acceptButtonText: {
        color: "#FFF",
        fontWeight: "bold",
        fontSize: 14,
    },
    emptyState: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 100,
    },
    emptyText: {
        marginTop: 20,
        fontSize: 16,
        textAlign: "center",
        width: "70%",
    },
});
