import React, { useState } from "react";
import {
    Text,
    View,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import useAuthControll from "../../hooks/useAuthControll";
import { useTheme } from "../../context/ThemeContext";

export default function ReqOtp() {
    const { colors } = useTheme();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const { requestOtp, loading } = useAuthControll();

    const handleRequestOtp = () => {
        requestOtp(name, email);
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.header}>
                        <View style={[styles.iconContainer, { backgroundColor: colors.primary }]}>
                            <Ionicons name="mail-unread" size={40} color="#FFFFFF" />
                        </View>
                        <Text style={[styles.title, { color: colors.text }]}>Welcome to Texly</Text>
                        <Text style={[styles.paragraph, { color: colors.subtext }]}>
                            Connect with friends using your unique identity. Enter your details to get started.
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.subtext }]}>Full Name</Text>
                            <View style={[styles.inputWrapper, { backgroundColor: colors.input, borderColor: colors.border }]}>
                                <Ionicons name="person-outline" size={20} color={colors.subtext} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    placeholder="Enter your name"
                                    placeholderTextColor={colors.subtext}
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: colors.subtext }]}>Email Address</Text>
                            <View style={[styles.inputWrapper, { backgroundColor: colors.input, borderColor: colors.border }]}>
                                <Ionicons name="at-outline" size={20} color={colors.subtext} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: colors.text }]}
                                    placeholder="example@mail.com"
                                    placeholderTextColor={colors.subtext}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    value={email}
                                    onChangeText={setEmail}
                                />
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: colors.primary }, (!name || !email || loading) && { opacity: 0.6 }]}
                            onPress={handleRequestOtp}
                            disabled={!name || !email || loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFF" />
                            ) : (
                                <>
                                    <Text style={styles.buttonText}>Continue</Text>
                                    <Ionicons name="arrow-forward" size={20} color="#FFF" style={styles.buttonIcon} />
                                </>
                            )}
                        </TouchableOpacity>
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
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 40,
        paddingBottom: 20,
    },
    header: {
        alignItems: "center",
        marginBottom: 40,
        marginTop: 40,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 24,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 10,
    },
    title: {
        fontSize: 32,
        fontWeight: "bold",
        marginBottom: 12,
        textAlign: "center",
    },
    paragraph: {
        fontSize: 16,
        textAlign: "center",
        lineHeight: 24,
        paddingHorizontal: 10,
    },
    form: {
        width: "100%",
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 13,
        fontWeight: "bold",
        marginBottom: 8,
        marginLeft: 4,
        letterSpacing: 1,
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 16,
        borderWidth: 1,
        paddingHorizontal: 16,
        height: 60,
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 16,
    },
    button: {
        flexDirection: "row",
        height: 60,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 8,
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "bold",
    },
    buttonIcon: {
        marginLeft: 10,
    },
});