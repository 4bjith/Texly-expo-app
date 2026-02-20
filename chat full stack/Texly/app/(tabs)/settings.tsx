import React, { useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import useAuthControll from "../../hooks/useAuthControll";
import { useRouter } from "expo-router";

export default function Settings() {
    const { theme, toggleTheme, colors } = useTheme();
    const { user, getMe, logout } = useAuthControll();
    const router = useRouter();

    useEffect(() => {
        getMe();
    }, []);

    const menuItems = [
        {
            icon: "person-outline",
            title: "Edit Profile",
            subtitle: "Name, Username, Profile Image",
            onPress: () => router.push("/(tabs)/editProfile"),
            color: "#007AFF"
        },
        {
            icon: "notifications-outline",
            title: "Notifications",
            subtitle: "Tone, Vibrate, Alerts",
            onPress: () => { },
            color: "#FF9500"
        },
        {
            icon: "lock-closed-outline",
            title: "Privacy",
            subtitle: "Blocked users, Read receipts",
            onPress: () => { },
            color: "#4CD964"
        },
        {
            icon: "help-circle-outline",
            title: "Help & Support",
            subtitle: "FAQ, Contact us",
            onPress: () => { },
            color: "#5856D6"
        }
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
                </View>

                {/* Profile Section */}
                <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Image
                        source={{ uri: user?.profile_image || `https://ui-avatars.com/api/?name=${user?.name || 'User'}&background=random` }}
                        style={styles.avatar}
                    />
                    <View style={styles.profileInfo}>
                        <Text style={[styles.name, { color: colors.text }]}>{user?.name || "User Name"}</Text>
                        <Text style={[styles.username, { color: colors.subtext }]}>@{user?.username || "username"}</Text>
                        <Text style={[styles.email, { color: colors.subtext }]}>{user?.email}</Text>
                    </View>
                </View>

                {/* Theme Toggle */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.subtext }]}>APPEARANCE</Text>
                    <View style={[styles.menuItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <View style={styles.menuIconWrapper}>
                            <Ionicons name={theme === 'dark' ? "moon" : "sunny"} size={22} color={theme === 'dark' ? "#FFD60A" : "#007AFF"} />
                            <Text style={[styles.menuText, { color: colors.text }]}>Dark Mode</Text>
                        </View>
                        <Switch
                            value={theme === 'dark'}
                            onValueChange={toggleTheme}
                            trackColor={{ false: "#767577", true: "#007AFF" }}
                            thumbColor={"#f4f3f4"}
                        />
                    </View>
                </View>

                {/* Menu Items */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.subtext }]}>ACCOUNT</Text>
                    {menuItems.map((item, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.menuItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                            onPress={item.onPress}
                        >
                            <View style={styles.menuIconWrapper}>
                                <View style={[styles.iconContainer, { backgroundColor: item.color + '15' }]}>
                                    <Ionicons name={item.icon as any} size={22} color={item.color} />
                                </View>
                                <View>
                                    <Text style={[styles.menuText, { color: colors.text }]}>{item.title}</Text>
                                    <Text style={[styles.menuSubtitle, { color: colors.subtext }]}>{item.subtitle}</Text>
                                </View>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={colors.subtext} />
                        </TouchableOpacity>
                    ))}
                </View>

                <TouchableOpacity
                    style={styles.logoutButton}
                    onPress={logout}
                >
                    <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>
                <View style={{ height: 100 }} />
            </ScrollView>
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
    },
    profileCard: {
        marginHorizontal: 24,
        padding: 24,
        borderRadius: 24,
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        marginBottom: 24,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
    },
    profileInfo: {
        marginLeft: 20,
        flex: 1,
    },
    name: {
        fontSize: 22,
        fontWeight: "bold",
    },
    username: {
        fontSize: 15,
        marginTop: 2,
    },
    email: {
        fontSize: 14,
        marginTop: 4,
    },
    section: {
        paddingHorizontal: 24,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 13,
        fontWeight: "bold",
        marginBottom: 10,
        marginLeft: 4,
        letterSpacing: 1,
    },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 8,
    },
    menuIconWrapper: {
        flexDirection: "row",
        alignItems: "center",
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 15,
    },
    menuText: {
        fontSize: 17,
        fontWeight: "600",
    },
    menuSubtitle: {
        fontSize: 13,
        marginTop: 2,
    },
    logoutButton: {
        marginHorizontal: 24,
        padding: 18,
        borderRadius: 16,
        backgroundColor: '#FF3B3015',
        alignItems: "center",
        marginTop: 10,
    },
    logoutText: {
        color: "#FF3B30",
        fontSize: 17,
        fontWeight: "bold",
    },
});
