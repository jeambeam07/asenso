import { Ionicons } from "@expo/vector-icons"; // palitan ng ibang icon lib kung hindi Expo
import { Href, useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// TODO: kapag na-persist na yung user info galing sa login.tsx (AsyncStorage /
// auth context), palitan itong hardcoded values ng galing doon.
const CURRENT_USER = {
    full_name: "jessa cruz onesanjose",
    role: "admin",
};

type IoniconName = keyof typeof Ionicons.glyphMap;

const PINK = "#d0177b";

export default function Profile() {
    const router = useRouter();
    const [loggingOut, setLoggingOut] = useState(false);

    const handlePersonalInfo = () => {
        // TODO: i-route papuntang personal info / edit profile screen mo
        router.push("/other/personal-info" as Href);
    };

    const handleLogout = () => {
        Alert.alert("Logout", "Are you sure you want to log out?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Logout",
                style: "destructive",
                onPress: confirmLogout,
            },
        ]);
    };

    const confirmLogout = async () => {
        setLoggingOut(true);
        try {
            // TODO: clear ang persisted auth (AsyncStorage.removeItem, auth
            // context reset, atbp.) dito bago mag-navigate papunta sa login.
            router.replace("/login" as Href);
        } finally {
            setLoggingOut(false);
        }
    };

    const tabs: {
        key: string;
        label: string;
        icon: IoniconName;
        active: boolean;
    }[] = [
        { key: "dashboard", label: "Dashboard", icon: "home", active: false },
        {
            key: "events",
            label: "Events",
            icon: "ticket-outline",
            active: false,
        },
        { key: "scan", label: "Scan", icon: "qr-code-outline", active: false },
        {
            key: "records",
            label: "Records",
            icon: "bar-chart-outline",
            active: false,
        },
        {
            key: "settings",
            label: "Settings",
            icon: "settings-outline",
            active: false,
        },
    ];

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Top header */}
            <View style={styles.header}>
                <Image
                    source={require("../../../assets/images/asenso-logo-small.png")} // palitan ng path ng logo mo
                    style={styles.headerLogo}
                    resizeMode="contain"
                />
            </View>

            {/* Body */}
            <View style={styles.body}>
                <View style={styles.avatarCircle}>
                    <Ionicons name="person" size={56} color="#c07a3e" />
                </View>

                <Text style={styles.name}>{CURRENT_USER.full_name}</Text>
                <Text style={styles.role}>{CURRENT_USER.role}</Text>

                <View style={styles.actions}>
                    <TouchableOpacity
                        style={styles.outlineButton}
                        activeOpacity={0.7}
                        onPress={handlePersonalInfo}
                    >
                        <Text style={styles.outlineButtonText}>
                            Personal Info
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.outlineButton}
                        activeOpacity={0.7}
                        onPress={handleLogout}
                        disabled={loggingOut}
                    >
                        <Text style={styles.outlineButtonText}>
                            {loggingOut ? "Logging out..." : "Logout"}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Bottom tab bar */}
            <View style={styles.tabBar}>
                {tabs.map((tab) => (
                    <TouchableOpacity
                        key={tab.key}
                        style={styles.tabItem}
                        onPress={() => router.push(`/other/${tab.key}` as Href)}
                    >
                        <Ionicons
                            name={tab.icon}
                            size={22}
                            color={tab.active ? "#fff" : "#f3c6de"}
                        />
                        <Text
                            style={[
                                styles.tabLabel,
                                tab.active && styles.tabLabelActive,
                            ]}
                        >
                            {tab.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#f2f2f2",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: "#fff",
    },
    headerLogo: {
        width: 170,
        height: 40,
    },
    body: {
        flex: 1,
        alignItems: "center",
        paddingTop: 48,
        paddingHorizontal: 24,
    },
    avatarCircle: {
        width: 110,
        height: 110,
        borderRadius: 55,
        borderWidth: 3,
        borderColor: PINK,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
        marginBottom: 16,
    },
    name: {
        fontSize: 16,
        fontWeight: "700",
        color: "#222",
        marginBottom: 2,
    },
    role: {
        fontSize: 13,
        fontWeight: "600",
        color: PINK,
        marginBottom: 40,
    },
    actions: {
        width: "100%",
        gap: 14,
    },
    outlineButton: {
        borderWidth: 1.5,
        borderColor: PINK,
        borderRadius: 24,
        height: 50,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },
    outlineButtonText: {
        color: PINK,
        fontSize: 15,
        fontWeight: "700",
    },
    tabBar: {
        flexDirection: "row",
        backgroundColor: PINK,
        paddingVertical: 10,
        paddingBottom: 16,
    },
    tabItem: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
    },
    tabLabel: {
        fontSize: 10,
        color: "#f3c6de",
        fontWeight: "600",
    },
    tabLabelActive: {
        color: "#fff",
    },
});
