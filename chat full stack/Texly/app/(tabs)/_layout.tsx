import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../context/ThemeContext";

export default function TabLayout() {
    const { colors } = useTheme();

    return (
        <Tabs screenOptions={{
            headerShown: false,
            tabBarStyle: {
                backgroundColor: colors.tabBar,
                borderTopColor: colors.border,
            },
            tabBarActiveTintColor: colors.tabIconSelected,
            tabBarInactiveTintColor: colors.tabIconDefault,
        }}>
            <Tabs.Screen name="Home" options={{
                title: "Chats",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="chatbubbles" size={size} color={color} />
                ),
            }} />
            <Tabs.Screen name="find" options={{
                title: "Find",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="search" size={size} color={color} />
                ),
            }} />
            <Tabs.Screen name="settings" options={{
                title: "Settings",
                tabBarIcon: ({ color, size }) => (
                    <Ionicons name="settings-outline" size={size} color={color} />
                ),
            }} />

            {/* Hidden Screens */}
            <Tabs.Screen name="ReqOtp" options={{ href: null, tabBarStyle: { display: 'none' } }} />
            <Tabs.Screen name="verifyOtp" options={{ href: null, tabBarStyle: { display: 'none' } }} />
            <Tabs.Screen name="Chat" options={{ href: null, tabBarStyle: { display: 'none' } }} />
            <Tabs.Screen name="editProfile" options={{ href: null, tabBarStyle: { display: 'none' } }} />
        </Tabs>
    );
}