import { Ionicons } from "@expo/vector-icons"; // palitan ng ibang icon lib kung hindi Expo
import { Href, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// TODO: point this at your PHP backend.
const API_BASE_URL =
    "https://dodgerblue-goldfinch-121962.hostingersite.com/api";
// TODO: palitan ng tamang filename ng PHP mo kung iba ang tawag dito
const STATS_ENDPOINT = "dashboard.php";

type IoniconName = keyof typeof Ionicons.glyphMap;

const PINK = "#d0177b";
const ORANGE = "#F7941D";

type DashboardStats = {
    total_households: number;
    total_members: number;
    total_events: number;
    active_programs: number;
    error: string | null;
};

export default function Dashboard() {
    const router = useRouter();

    const [statsData, setStatsData] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        setLoading(true);
        setErrorMsg("");
        try {
            const response = await fetch(`${API_BASE_URL}/${STATS_ENDPOINT}`);
            const rawText = await response.text();

            if (!response.ok) {
                setErrorMsg(`Server error ${response.status}.`);
                return;
            }

            const data: DashboardStats = JSON.parse(rawText);

            if (data.error) {
                setErrorMsg(data.error);
            }

            setStatsData(data);
        } catch (err) {
            setErrorMsg("Couldn't reach the server. Check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const stats: {
        key: string;
        label: string;
        value: number;
        icon: IoniconName;
        color: string;
    }[] = [
        {
            key: "households",
            label: "Total Households",
            value: statsData?.total_households ?? 0,
            icon: "home",
            color: PINK,
        },
        {
            key: "members",
            label: "Total Members",
            value: statsData?.total_members ?? 0,
            icon: "people",
            color: "#2E7D32",
        },
        {
            key: "events",
            label: "Total Events",
            value: statsData?.total_events ?? 0,
            icon: "calendar",
            color: PINK,
        },
        {
            key: "programs",
            label: "Active program",
            value: statsData?.active_programs ?? 0,
            icon: "briefcase",
            color: "#6A4C93",
        },
    ];

    const tabs: {
        key: string;
        label: string;
        icon: IoniconName;
        active: boolean;
    }[] = [
        { 
            key: "dashboard",
            label: "Dashboard",
            icon: "home",
            active: true 
            },
        {
            key: "events",
            label: "Events",
            icon: "ticket-outline",
            active: false,
        },
        {
            key: "scan", 
            label: "Scan", 
            icon: "qr-code-outline", 
            active: false 
        },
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
                <TouchableOpacity
                    style={styles.profileButton}
                    onPress={() => router.push("/other/profile" as Href)}
                >
                    <Ionicons name="person-outline" size={22} color={PINK} />
                </TouchableOpacity>
            </View>

            {/* Orange banner */}
            <View style={styles.banner}>
                <Text style={styles.bannerTitle}>ASENSO SAN JOSEÑO</Text>
                <Text style={styles.bannerSubtitle}>
                    ASENSO SAN JOSEÑO · One City One Data, One Service
                </Text>
            </View>

            <ScrollView
                style={styles.scrollArea}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {!!errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

                {loading ? (
                    <ActivityIndicator color={PINK} style={{ marginTop: 40 }} />
                ) : (
                    <View style={styles.grid}>
                        {stats.map((stat) => (
                            <View key={stat.key} style={styles.card}>
                                <Text style={styles.cardLabel}>
                                    {stat.label}
                                </Text>
                                <View style={styles.cardIconWrapper}>
                                    <Ionicons
                                        name={stat.icon}
                                        size={48}
                                        color={stat.color}
                                    />
                                </View>
                                <Text style={styles.cardValue}>
                                    {stat.value}
                                </Text>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>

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

const CARD_SIZE = "48%";

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#f2f2f2",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: "#fff",
    },
    headerLogo: {
        width: 170,
        height: 40,
    },
    profileButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: PINK,
        justifyContent: "center",
        alignItems: "center",
    },
    banner: {
        backgroundColor: ORANGE,
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    bannerTitle: {
        color: "#fff",
        fontSize: 20,
        fontWeight: "700",
    },
    bannerSubtitle: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "600",
        marginTop: 4,
    },
    scrollArea: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 24,
    },
    errorText: {
        color: "#C0392B",
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 12,
        textAlign: "center",
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
    },
    card: {
        width: CARD_SIZE,
        backgroundColor: "#fff",
        borderRadius: 16,
        paddingVertical: 20,
        paddingHorizontal: 12,
        alignItems: "center",
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    cardLabel: {
        fontSize: 14,
        fontWeight: "700",
        color: "#333",
        marginBottom: 12,
        textAlign: "center",
    },
    cardIconWrapper: {
        height: 64,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },
    cardValue: {
        fontSize: 22,
        fontWeight: "700",
        color: "#333",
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
