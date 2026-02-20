import React, { useState, useEffect } from "react";
import {
    Text,
    View,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    TextInput,
    StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "../../context/ThemeContext";
import useAuthControll from "../../hooks/useAuthControll";
import { baseUrl } from "../../api/baseUrl";

export default function Home() {
    const { colors, theme } = useTheme();
    const [search, setSearch] = useState("");
    const router = useRouter();
    const { fetchMessages, fetchFriends, messages, friends, user } = useAuthControll();
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setRefreshing(true);
        await Promise.all([
            fetchMessages(""),
            fetchFriends()
        ]);
        setRefreshing(false);
    };

    const renderFriendItem = ({ item }: { item: any }) => {
        const displayImage = item.profile_image ? `${baseUrl}/${item.profile_image}` : `https://ui-avatars.com/api/?name=${item.name}&background=random`;
        return (
            <TouchableOpacity
                style={styles.friendItem}
                onPress={() => router.push({
                    pathname: "/(tabs)/Chat",
                    params: { id: item.user_id?.toString(), name: item.name, image: displayImage }
                })}
            >
                <View style={styles.friendAvatarContainer}>
                    <Image source={{ uri: displayImage }} style={styles.friendAvatar} />
                    {item.is_online === 'online' && <View style={[styles.onlineDot, { borderColor: colors.background }]} />}
                </View>
                <Text style={[styles.friendName, { color: colors.text }]} numberOfLines={1}>{item.name.split(' ')[0]}</Text>
            </TouchableOpacity>
        );
    };

    const renderItem = ({ item }: { item: any }) => {
        const isMe = item.sender_id?.user_id === user?.user_id;
        const otherUser = isMe ? item.receiver_id : item.sender_id;
        const displayName = otherUser?.name || "Unknown";
        const displayImage = otherUser?.profile_image ? `${baseUrl}/${otherUser.profile_image}` : `https://ui-avatars.com/api/?name=${displayName}&background=random`;
        const displayTime = item.sent_at ? new Date(item.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "";

        return (
            <TouchableOpacity
                style={styles.chatItem}
                onPress={() => router.push({
                    pathname: "/(tabs)/Chat",
                    params: { id: otherUser?.user_id?.toString(), name: displayName, image: displayImage }
                })}
            >
                <View style={styles.avatarContainer}>
                    <Image source={{ uri: displayImage }} style={styles.avatar} />
                    {otherUser?.is_online === 'online' && <View style={[styles.onlineBadge, { borderColor: colors.background }]} />}
                </View>

                <View style={styles.chatInfo}>
                    <View style={styles.chatHeader}>
                        <Text style={[styles.name, { color: colors.text }]}>{displayName}</Text>
                        <Text style={[styles.time, { color: colors.subtext }]}>{displayTime}</Text>
                    </View>

                    <View style={styles.messageRow}>
                        <Text
                            style={[styles.message, { color: colors.subtext }, item.unread_count > 0 && { color: colors.text, fontWeight: 'bold' }]}
                            numberOfLines={1}
                        >
                            {isMe ? `You: ${item.message}` : item.message}
                        </Text>
                        {item.unread_count > 0 && (
                            <View style={[styles.unreadBadge, { backgroundColor: colors.primary }]}>
                                <Text style={styles.unreadCount}>{item.unread_count}</Text>
                            </View>
                        )}
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    const ListHeader = () => {
        if (friends.length === 0) return null;
        return (
            <View style={styles.friendsSection}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Active Now</Text>
                <FlatList
                    data={friends}
                    renderItem={renderFriendItem}
                    keyExtractor={(item) => item.user_id.toString()}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.friendsList}
                />
                <View style={[styles.headerSeparator, { backgroundColor: colors.border }]} />
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={theme === 'dark' ? "light-content" : "dark-content"} backgroundColor={colors.card} />

            <View style={[styles.header, { backgroundColor: colors.card }]}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Messages</Text>
                <TouchableOpacity style={styles.headerIcon}>
                    <Ionicons name="camera-outline" size={24} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.headerIcon}>
                    <Ionicons name="create-outline" size={24} color={colors.text} />
                </TouchableOpacity>
            </View>

            <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
                <View style={[styles.searchBar, { backgroundColor: colors.input }]}>
                    <Ionicons name="search" size={20} color={colors.subtext} style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text }]}
                        placeholder="Search chats..."
                        placeholderTextColor={colors.subtext}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>

            <FlatList
                data={messages}
                renderItem={renderItem}
                ListHeaderComponent={ListHeader}
                refreshing={refreshing}
                onRefresh={loadData}
                keyExtractor={(item) => item.message_id?.toString() || Math.random().toString()}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={() => <View style={[styles.separator, { backgroundColor: colors.border }]} />}
            />

            <TouchableOpacity
                style={[styles.fab, { backgroundColor: colors.primary }]}
                onPress={() => router.push("/(tabs)/find")}
            >
                <Ionicons name="add" size={30} color="#FFF" />
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: "bold",
        flex: 1,
    },
    headerIcon: {
        marginLeft: 20,
    },
    searchContainer: {
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    searchBar: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
    },
    listContent: {
        paddingBottom: 100,
    },
    friendsSection: {
        paddingVertical: 15,
        backgroundColor: "transparent",
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "bold",
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    friendsList: {
        paddingHorizontal: 15,
    },
    friendItem: {
        alignItems: "center",
        width: 80,
    },
    friendAvatarContainer: {
        position: "relative",
        marginBottom: 5,
    },
    friendAvatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#333",
    },
    onlineDot: {
        position: "absolute",
        right: 2,
        bottom: 2,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: "#4CAF50",
        borderWidth: 2,
    },
    friendName: {
        fontSize: 13,
    },
    headerSeparator: {
        height: 0.5,
        marginTop: 15,
        marginHorizontal: 20,
    },
    chatItem: {
        flexDirection: "row",
        paddingHorizontal: 20,
        paddingVertical: 15,
        alignItems: "center",
    },
    avatarContainer: {
        position: "relative",
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: "#333",
    },
    onlineBadge: {
        position: "absolute",
        right: 2,
        bottom: 2,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: "#4CAF50",
        borderWidth: 2,
    },
    chatInfo: {
        flex: 1,
        marginLeft: 15,
        justifyContent: "center",
    },
    chatHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 5,
    },
    name: {
        fontSize: 17,
        fontWeight: "bold",
    },
    time: {
        fontSize: 13,
    },
    messageRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    message: {
        fontSize: 15,
        flex: 1,
        marginRight: 10,
    },
    unreadBadge: {
        minWidth: 20,
        height: 20,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 6,
    },
    unreadCount: {
        color: "#FFF",
        fontSize: 12,
        fontWeight: "bold",
    },
    separator: {
        height: 1,
        marginLeft: 95,
    },
    fab: {
        position: "absolute",
        right: 20,
        bottom: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 8,
    },
});