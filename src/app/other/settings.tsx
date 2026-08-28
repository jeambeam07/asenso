import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from "react-native";

type ToggleRow = {
    id: string;
    label: string;
    description: string;
};

const TOGGLES: ToggleRow[] = [
    {
        id: "notifications",
        label: "Push Notifications",
        description: "Get updates about your orders and deliveries",
    },
    {
        id: "sms",
        label: "SMS Alerts",
        description: "Receive order confirmations via SMS",
    },
    {
        id: "location",
        label: "Location Services",
        description: "Allow app to access your location for tracking",
    },
    {
        id: "darkMode",
        label: "Dark Mode",
        description: "Switch to a darker color theme",
    },
];

type LinkRow = {
    id: string;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
};

const LINKS: LinkRow[] = [
    { id: "password", label: "Change Password", icon: "lock-closed-outline" },
    { id: "language", label: "Language", icon: "language-outline" },
    { id: "privacy", label: "Privacy Policy", icon: "document-text-outline" },
    { id: "terms", label: "Terms of Service", icon: "document-outline" },
];

export default function Settings() {
    const router = useRouter();
    const [toggleValues, setToggleValues] = useState<Record<string, boolean>>({
        notifications: true,
        sms: true,
        location: true,
        darkMode: false,
    });

    const toggle = (id: string) => {
        setToggleValues((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Pressable onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                    </Pressable>
                    <Text style={styles.headerTitle}>Settings</Text>
                    <View style={{ width: 26 }} />
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.sectionTitle}>Preferences</Text>
                <View style={styles.card}>
                    {TOGGLES.map((row, index) => (
                        <View
                            key={row.id}
                            style={[
                                styles.toggleRow,
                                index === TOGGLES.length - 1 && {
                                    borderBottomWidth: 0,
                                },
                            ]}
                        >
                            <View style={{ flex: 1 }}>
                                <Text style={styles.toggleLabel}>
                                    {row.label}
                                </Text>
                                <Text style={styles.toggleDescription}>
                                    {row.description}
                                </Text>
                            </View>
                            <Switch
                                value={toggleValues[row.id]}
                                onValueChange={() => toggle(row.id)}
                                trackColor={{
                                    false: "#D9D9EF",
                                    true: "#d0177b",
                                }}
                                thumbColor="#FFFFFF"
                            />
                        </View>
                    ))}
                </View>

                <Text style={styles.sectionTitle}>Account</Text>
                <View style={styles.card}>
                    {LINKS.map((row, index) => (
                        <Pressable
                            key={row.id}
                            style={[
                                styles.linkRow,
                                index === LINKS.length - 1 && {
                                    borderBottomWidth: 0,
                                },
                            ]}
                            onPress={() => console.log(row.label)}
                        >
                            <Ionicons
                                name={row.icon}
                                size={20}
                                color="#d0177b"
                                style={{ marginRight: 12 }}
                            />
                            <Text style={styles.linkLabel}>{row.label}</Text>
                            <Ionicons
                                name="chevron-forward"
                                size={18}
                                color="#9A9AC7"
                            />
                        </Pressable>
                    ))}
                </View>

                <Pressable
                    style={styles.logoutButton}
                    onPress={() => router.replace("/other/login")}
                >
                    <Text style={styles.logoutButtonText}>Log Out</Text>
                </Pressable>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F5FA",
    },

    header: {
        backgroundColor: "#d0177b",
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 24,
    },

    headerTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    headerTitle: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "700",
    },

    content: {
        padding: 20,
        paddingBottom: 60,
    },

    sectionTitle: {
        color: "#1A1A2E",
        fontSize: 14,
        fontWeight: "700",
        marginBottom: 10,
        marginTop: 10,
    },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#E4E4F7",
        marginBottom: 10,
    },

    toggleRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F7",
    },

    toggleLabel: {
        color: "#1A1A2E",
        fontSize: 14,
        fontWeight: "700",
    },

    toggleDescription: {
        color: "#5C5D8A",
        fontSize: 11,
        marginTop: 2,
    },

    linkRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F7",
    },

    linkLabel: {
        flex: 1,
        color: "#1A1A2E",
        fontSize: 14,
        fontWeight: "600",
    },

    logoutButton: {
        borderRadius: 25,
        paddingVertical: 14,
        alignItems: "center",
        borderWidth: 1.5,
        borderColor: "#C0392B",
        marginTop: 20,
    },

    logoutButtonText: {
        color: "#C0392B",
        fontSize: 15,
        fontWeight: "700",
    },
});
