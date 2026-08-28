import { Ionicons } from "@expo/vector-icons"; // palitan ng ibang icon lib kung hindi Expo
import { Href, useLocalSearchParams, useRouter } from "expo-router";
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

const PINK = "#d0177b";
const TEAL = "#37c9c9";
const ORANGE = "#e07a1f";

type IoniconName = keyof typeof Ionicons.glyphMap;

type ClaimRow = {
    claim_id: string;
    event_id: string;
    member_id: string;
    claimed_at: string;
    claim_type: string;
    representative_name: string;
    rep_lastname: string;
    rep_firstname: string;
    rep_middlename: string;
    rep_ext: string;
    rep_birthdate: string;
    rep_role: string;
    rep_qrcode: string;
    household_id: string;
    address1: string;
    address2: string;
    subdivision: string;
    barangay: string;
    family_type: string;
    event_name: string;
    event_date: string;
    end_date: string;
    representative_source: "HEAD" | "MEMBER";
};

export default function ClaimList() {
    const router = useRouter();
    const { eventId } = useLocalSearchParams<{ eventId: string }>();

    const [claims, setClaims] = useState<ClaimRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");
    const [search, setSearch] = useState("");

    useEffect(() => {
        if (eventId) fetchClaims();
        else setLoading(false);
    }, [eventId]);

    const fetchClaims = async () => {
        setLoading(true);
        setErrorMsg("");
        try {
            const body = new URLSearchParams();
            body.append("eventID", String(eventId));
            // Backend reads this key but doesn't currently use it for filtering —
            // sent as empty string just so PHP's $_POST index isn't undefined.
            body.append("Head of the Family", "");

            const response = await fetch(`${API_BASE_URL}/claimList.php`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: body.toString(),
            });

            const rawText = await response.text();

            if (!response.ok) {
                setErrorMsg(`Server error ${response.status}.`);
                setClaims([]);
                return;
            }

            const data = JSON.parse(rawText);
            setClaims(Array.isArray(data) ? data : []);
        } catch (err) {
            setErrorMsg("Couldn't reach the server. Check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const filteredClaims = useMemo(() => {
        if (!search.trim()) return claims;
        return claims.filter((c) =>
            c.household_id?.toString().includes(search.trim()),
        );
    }, [claims, search]);

    const formatDateTime = (value: string) => {
        if (!value) return "";
        const d = new Date(value.replace(" ", "T"));
        if (isNaN(d.getTime())) return value;
        return d
            .toLocaleString("en-PH", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                hour12: false,
            })
            .replace(",", "");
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

    const renderItem = ({ item }: { item: ClaimRow }) => (
        <View style={styles.card}>
            <Text style={styles.fieldLabel}>Household ID :</Text>
            <Text style={styles.householdId}>{item.household_id}</Text>

            <Text style={styles.fieldLabel}>
                Head :{" "}
                <Text style={styles.fieldValue}>
                    {item.representative_name || ""}
                </Text>
            </Text>

            <Text style={styles.fieldLabel}>
                Event Name :{" "}
                <Text style={styles.eventNameValue}>{item.event_name}</Text>
            </Text>

            <Text style={styles.fieldLabel}>
                Claim date :{" "}
                <Text style={styles.claimDateValue}>
                    {formatDateTime(item.claimed_at)}
                </Text>
            </Text>

            <TouchableOpacity
                style={styles.viewButton}
                onPress={() =>
                    router.push(
                        `/other/claim-detail?eventId=${item.event_id}&householdId=${item.household_id}` as Href,
                    )
                }
            >
                <Text style={styles.viewButtonText}>View Claim</Text>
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
                    placeholder="Search Household ID"
                    placeholderTextColor="#999"
                    value={search}
                    onChangeText={setSearch}
                    keyboardType="numeric"
                />
                <Ionicons name="search" size={20} color={PINK} />
            </View>

            {!!errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

            {loading ? (
                <ActivityIndicator color={PINK} style={{ marginTop: 40 }} />
            ) : filteredClaims.length === 0 ? (
                <Text style={styles.emptyText}>No claims found.</Text>
            ) : (
                <FlatList
                    data={filteredClaims}
                    keyExtractor={(item) => item.claim_id}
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
    },
    fieldValue: {
        color: "#222",
        fontWeight: "700",
    },
    householdId: {
        fontSize: 20,
        fontWeight: "700",
        color: "#222",
        marginBottom: 8,
        marginTop: -2,
    },
    eventNameValue: {
        color: ORANGE,
        fontWeight: "700",
    },
    claimDateValue: {
        color: ORANGE,
        fontWeight: "700",
    },
    viewButton: {
        backgroundColor: TEAL,
        borderRadius: 24,
        height: 46,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 10,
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
