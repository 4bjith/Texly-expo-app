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
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";
import useAuthControll from "../../hooks/useAuthControll";
import { useRouter } from "expo-router";

export default function EditProfile() {
    const { colors } = useTheme();
    const { user, updateProfile, loading, getMe } = useAuthControll();
    const router = useRouter();

    const [name, setName] = useState(user?.name || "");
    const [username, setUsername] = useState(user?.username || "");
    const [profileImage, setProfileImage] = useState(user?.profile_image || "");

    useEffect(() => {
        if (!user) getMe();
    }, []);

    useEffect(() => {
        if (user) {
            setName(user.name);
            setUsername(user.username || "");
            setProfileImage(user.profile_image || "");
        }
    }, [user]);

    const handleSave = async () => {
        if (!name.trim() || !username.trim()) {
            Alert.alert("Error", "Name and Username are required.");
            return;
        }

        const res = await updateProfile({ name, username, profile_image: profileImage });
        if (res?.success) {
            Alert.alert("Success", "Profile updated successfully!");
            router.back();
        } else {
            Alert.alert("Error", res?.message || "Failed to update profile.");
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.title, { color: colors.text }]}>Edit Profile</Text>
                    <TouchableOpacity onPress={handleSave} disabled={loading}>
                        {loading ? (
                            <ActivityIndicator size="small" color={colors.primary} />
                        ) : (
                            <Text style={[styles.saveText, { color: colors.primary }]}>Save</Text>
                        )}
                    </TouchableOpacity>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.avatarSection}>
                        <Image
                            source={{ uri: profileImage || `https://ui-avatars.com/api/?name=${name || 'User'}&background=random` }}
                            style={styles.avatar}
                        />
                        <TouchableOpacity style={[styles.editAvatarButton, { backgroundColor: colors.primary }]}>
                            <Ionicons name="camera" size={20} color="#FFF" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.subtext }]}>FULL NAME</Text>
                            <View style={[styles.inputWrapper, { backgroundColor: colors.input, borderColor: colors.border }]}>
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    value={name}
                                    onChangeText={setName}
                                    placeholder="Enter your name"
                                    placeholderTextColor={colors.subtext}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.subtext }]}>USERNAME</Text>
                            <View style={[styles.inputWrapper, { backgroundColor: colors.input, borderColor: colors.border }]}>
                                <Text style={{ color: colors.subtext, fontSize: 18, marginLeft: 16 }}>@</Text>
                                <TextInput
                                    style={[styles.input, { color: colors.text, marginLeft: 0 }]}
                                    value={username}
                                    onChangeText={setUsername}
                                    placeholder="unique_username"
                                    placeholderTextColor={colors.subtext}
                                    autoCapitalize="none"
                                />
                            </View>
                            <Text style={[styles.helperText, { color: colors.subtext }]}>
                                Only lowercase letters, numbers, _, @, and . allowed.
                            </Text>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.subtext }]}>EMAIL (READ ONLY)</Text>
                            <View style={[styles.inputWrapper, { backgroundColor: colors.input, borderColor: colors.border, opacity: 0.6 }]}>
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    value={user?.email}
                                    editable={false}
                                />
                            </View>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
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
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    backButton: {
        padding: 5,
    },
    title: {
        fontSize: 18,
        fontWeight: "bold",
    },
    saveText: {
        fontSize: 18,
        fontWeight: "bold",
        padding: 5,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    avatarSection: {
        alignItems: "center",
        marginTop: 30,
        marginBottom: 40,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
    },
    editAvatarButton: {
        position: "absolute",
        bottom: 0,
        right: "35%",
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 3,
        borderColor: "#FFF",
    },
    form: {
        paddingHorizontal: 24,
    },
    inputGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 12,
        fontWeight: "bold",
        marginBottom: 8,
        marginLeft: 4,
        letterSpacing: 1,
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderRadius: 16,
        height: 56,
    },
    input: {
        flex: 1,
        fontSize: 16,
        paddingHorizontal: 16,
    },
    helperText: {
        fontSize: 12,
        marginTop: 6,
        marginLeft: 4,
        lineHeight: 18,
    },
});
