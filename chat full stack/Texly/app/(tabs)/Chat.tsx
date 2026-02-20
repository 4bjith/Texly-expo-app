import React, { useState, useRef, useEffect } from "react";
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import useAuthControll from "../../hooks/useAuthControll";
import { useTheme } from "../../context/ThemeContext";

export default function Chat() {
    const { id, name, image } = useLocalSearchParams<{ id: string, name: string, image: string }>();
    const router = useRouter();
    const { colors, theme } = useTheme();
    const [message, setMessage] = useState("");
    const { fetchMessages, sendMessage, messages, user } = useAuthControll();
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        if (id) {
            fetchMessages(id);
        }
    }, [id]);

    const handleSendMessage = async () => {
        if (message.trim().length === 0 || !id) return;

        await sendMessage(id, message);
        setMessage("");

        // Auto scroll to bottom
        setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
    };

    const renderMessage = ({ item }: { item: any }) => {
        const isMe = String(item.sender_id?.user_id) === String(user?.user_id);
        const displayTime = item.sent_at ? new Date(item.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "";

        return (
            <View style={[styles.messageWrapper, isMe ? styles.myMessageWrapper : styles.otherMessageWrapper]}>
                <View style={[
                    styles.messageBubble,
                    isMe ? { backgroundColor: colors.primary, borderBottomRightRadius: 2 }
                        : { backgroundColor: colors.card, borderBottomLeftRadius: 2, borderWidth: 1, borderColor: colors.border }
                ]}>
                    <Text style={[styles.messageText, { color: isMe ? "#FFF" : colors.text }]}>
                        {item.message}
                    </Text>
                    <Text style={[
                        styles.messageTime,
                        { color: isMe ? "rgba(255,255,255,0.7)" : colors.subtext }
                    ]}>
                        {displayTime}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={theme === 'dark' ? "light-content" : "dark-content"} backgroundColor={colors.card} />

            {/* Chat Header */}
            <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>

                <View style={styles.userInfo}>
                    <Image source={{ uri: image }} style={styles.avatar} />
                    <View style={styles.nameContainer}>
                        <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
                        <Text style={styles.status}>Online</Text>
                    </View>
                </View>

                <View style={styles.headerActions}>
                    <TouchableOpacity style={styles.actionIcon}>
                        <Ionicons name="videocam-outline" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.actionIcon}>
                        <Ionicons name="call-outline" size={24} color={colors.text} />
                    </TouchableOpacity>
                </View>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : undefined}
                style={styles.content}
                keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderMessage}
                    keyExtractor={(item) => item.message_id?.toString() || Math.random().toString()}
                    contentContainerStyle={styles.messageList}
                    showsVerticalScrollIndicator={false}
                    onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
                />

                {/* Input Area */}
                <View style={[styles.inputArea, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
                    <TouchableOpacity style={styles.attachButton}>
                        <Ionicons name="add" size={24} color={colors.subtext} />
                    </TouchableOpacity>

                    <View style={[styles.textInputContainer, { backgroundColor: colors.input }]}>
                        <TextInput
                            style={[styles.textInput, { color: colors.text }]}
                            placeholder="Type a message..."
                            placeholderTextColor={colors.subtext}
                            value={message}
                            onChangeText={setMessage}
                            multiline
                        />
                        <TouchableOpacity style={styles.emojiButton}>
                            <Ionicons name="happy-outline" size={24} color={colors.subtext} />
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={[
                            styles.sendButton,
                            { backgroundColor: message.trim() ? colors.primary : colors.input },
                            !message.trim() && { borderWidth: 1, borderColor: colors.border }
                        ]}
                        onPress={handleSendMessage}
                    >
                        <Ionicons
                            name={message.trim() ? "send" : "mic"}
                            size={22}
                            color={message.trim() ? "#FFF" : colors.subtext}
                        />
                    </TouchableOpacity>
                </View>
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
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderBottomWidth: 0.5,
    },
    backButton: {
        padding: 5,
    },
    userInfo: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        marginLeft: 10,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#333",
    },
    nameContainer: {
        marginLeft: 10,
    },
    name: {
        fontSize: 16,
        fontWeight: "bold",
    },
    status: {
        fontSize: 12,
        color: "#4CAF50",
    },
    headerActions: {
        flexDirection: "row",
    },
    actionIcon: {
        marginLeft: 20,
        padding: 5,
    },
    content: {
        flex: 1,
    },
    messageList: {
        paddingHorizontal: 15,
        paddingVertical: 20,
    },
    messageWrapper: {
        marginBottom: 10,
        maxWidth: "80%",
    },
    myMessageWrapper: {
        alignSelf: "flex-end",
    },
    otherMessageWrapper: {
        alignSelf: "flex-start",
    },
    messageBubble: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 18,
    },
    messageText: {
        fontSize: 15,
        lineHeight: 20,
    },
    messageTime: {
        fontSize: 10,
        alignSelf: "flex-end",
        marginTop: 4,
    },
    inputArea: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderTopWidth: 0.5,
    },
    attachButton: {
        padding: 8,
    },
    textInputContainer: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 22,
        paddingHorizontal: 15,
        marginHorizontal: 8,
        minHeight: 40,
        maxHeight: 100,
    },
    textInput: {
        flex: 1,
        fontSize: 15,
        paddingVertical: 8,
    },
    emojiButton: {
        padding: 5,
    },
    sendButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: "center",
        alignItems: "center",
    },
});