import { Ionicons } from "@expo/vector-icons"; // palitan ng ibang icon lib kung hindi Expo
import { Href, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

// TODO: point this at your PHP backend.
const API_BASE_URL =
    "https://dodgerblue-goldfinch-121962.hostingersite.com/api";
// TODO: palitan ng tamang filename ng PHP mo pagbigay mo ng backend
const RECORDS_ENDPOINT = "householdlist.php";

const PINK = "#d0177b";
const TEAL = "#37c9c9";
const ORANGE = "#e07a1f";

type IoniconName = keyof typeof Ionicons.glyphMap;

type HouseholdRow = {
    household_id: string;
    head_role: string; // e.g. "Head of the Family"
    household_name: string; // hal. "BILAG, JECEL BALACLAOT"
    birthdate: string;
    barangay: string;
    address1: string;
    address2: string;
};

export default function Records() {
    const router = useRouter();

    const [households, setHouseholds] = useState<HouseholdRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [search, setSearch] = useState("");

    useEffect(() => {
        fetchHouseholds();
    }, []);

    const fetchHouseholds = async () => {
        setLoading(true);
        setErrorMsg("");
        try {
            const response = await fetch(`${API_BASE_URL}/${RECORDS_ENDPOINT}`);
            const rawText = await response.text();

            if (!response.ok) {
                setErrorMsg(`Server error ${response.status}.`);
                return;
            }

            const data = JSON.parse(rawText);
            setHouseholds(Array.isArray(data) ? data : []);
        } catch (err) {
            setErrorMsg("Couldn't reach the server. Check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const filteredHouseholds = useMemo(() => {
        if (!search.trim()) return households;
        const q = search.trim().toLowerCase();
        return households.filter(
            (h) =>
                h.household_id?.toString().toLowerCase().includes(q) ||
                h.household_name?.toLowerCase().includes(q),
        );
    }, [households, search]);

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
            active: true,
        },
        {
            key: "settings",
            label: "Settings",
            icon: "settings-outline",
            active: false,
        },
    ];

    const renderItem = ({ item }: { item: HouseholdRow }) => (
        <View style={styles.card}>
            <Text style={styles.fieldLabel}>Household ID :</Text>
            <Text style={styles.householdId}>{item.household_id}</Text>

            {!!item.head_role && (
                <Text style={styles.roleText}>{item.head_role}</Text>
            )}

            <Text style={styles.fieldLabel}>Household Name</Text>
            <Text style={styles.fieldValueBold}>{item.household_name}</Text>

            <Text style={styles.fieldLabel}>
                Birthdate :{" "}
                <Text style={styles.birthdateValue}>{item.birthdate}</Text>
            </Text>

            <Text style={styles.fieldLabel}>barangay :</Text>
            <Text style={styles.fieldValueBold}>{item.barangay}</Text>

            <Text style={styles.fieldLabel}>
                Address 1 :{" "}
                <Text style={styles.fieldValueBold}>{item.address1}</Text>
            </Text>
            <Text style={styles.fieldLabel}>
                Address 2 :{" "}
                <Text style={styles.fieldValueBold}>{item.address2}</Text>
            </Text>

            <TouchableOpacity
                style={styles.viewButton}
                onPress={() =>
                    router.push(
                        `/other/household-members?householdId=${item.household_id}` as Href,
                    )
                }
            >
                <Text style={styles.viewButtonText}>View Household Member</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.header}>
                <Image
                    source={require("../../../assets/images/asenso-logo-small.png")} // palitan ng path ng logo mo
                    style={styles.headerLogo}
                    resizeMode="contain"
                />
                <TouchableOpacity style={styles.profileButton}>
                    <Ionicons name="person-outline" size={22} color={PINK} />
                </TouchableOpacity>
            </View>

            {/* Search bar */}
            <View style={styles.searchWrapper}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Enter HHID, name..."
                    placeholderTextColor="#999"
                    value={search}
                    onChangeText={setSearch}
                />
                <Ionicons name="search" size={20} color={PINK} />
            </View>

            {!!errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

            {loading ? (
                <ActivityIndicator color={PINK} style={{ marginTop: 40 }} />
            ) : filteredHouseholds.length === 0 ? (
                <Text style={styles.emptyText}>No households found.</Text>
            ) : (
                <FlatList
                    data={filteredHouseholds}
                    keyExtractor={(item) => item.household_id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}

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
        backgroundColor: "#eeeeee",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 12,
        backgroundColor: "#f2f2f2",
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
    searchWrapper: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#fff",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#ddd",
        marginHorizontal: 16,
        marginBottom: 12,
        paddingHorizontal: 14,
        height: 46,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: "#333",
    },
    errorText: {
        color: "#C0392B",
        fontSize: 13,
        fontWeight: "600",
        marginHorizontal: 16,
        marginBottom: 8,
    },
    emptyText: {
        textAlign: "center",
        color: "#888",
        marginTop: 40,
        fontSize: 14,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    fieldLabel: {
        fontSize: 13,
        color: "#555",
        marginBottom: 4,
        marginTop: 6,
    },
    householdId: {
        fontSize: 20,
        fontWeight: "700",
        color: "#222",
        marginBottom: 2,
    },
    roleText: {
        fontSize: 13,
        fontWeight: "700",
        color: ORANGE,
        marginBottom: 6,
    },
    fieldValueBold: {
        fontSize: 14,
        fontWeight: "700",
        color: "#222",
    },
    birthdateValue: {
        color: ORANGE,
        fontWeight: "700",
    },
    viewButton: {
        backgroundColor: TEAL,
        borderRadius: 24,
        height: 46,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 14,
    },
    viewButtonText: {
        color: "#fff",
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
