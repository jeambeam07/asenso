import { Ionicons } from "@expo/vector-icons"; // palitan ng ibang icon lib kung hindi Expo
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// TODO: point this at your PHP backend.
const API_BASE_URL =
    "https://dodgerblue-goldfinch-121962.hostingersite.com/api";
const ENDPOINT = "householdMemberlist.php";

const PINK = "#d0177b";

type MemberRow = {
    member_id: string;
    lastname: string;
    firstname: string;
    middlename: string;
    ext: string;
    birthdate: string;
    member_role: string;
    qrcode_string: string;
};

export default function HouseholdMembers() {
    const router = useRouter();
    const { householdId } = useLocalSearchParams<{ householdId: string }>();

    const [members, setMembers] = useState<MemberRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    useEffect(() => {
        if (householdId) fetchMembers();
        else setLoading(false);
    }, [householdId]);

    const fetchMembers = async () => {
        setLoading(true);
        setErrorMsg("");
        try {
            const body = new URLSearchParams();
            body.append("household_id", String(householdId));

            const response = await fetch(`${API_BASE_URL}/${ENDPOINT}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: body.toString(),
            });

            const rawText = await response.text();

            if (!response.ok) {
                setErrorMsg(`Server error ${response.status}.`);
                setMembers([]);
                return;
            }

            const data = JSON.parse(rawText);
            setMembers(Array.isArray(data) ? data : []);
        } catch (err) {
            setErrorMsg("Couldn't reach the server. Check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const computeAge = (birthdate: string) => {
        if (!birthdate) return null;
        const bd = new Date(birthdate);
        if (isNaN(bd.getTime())) return null;
        const today = new Date();
        let age = today.getFullYear() - bd.getFullYear();
        const m = today.getMonth() - bd.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < bd.getDate())) age--;
        return age;
    };

    const fullName = (m: MemberRow) =>
        [m.lastname + ",", m.firstname, m.middlename, m.ext]
            .filter(Boolean)
            .join(" ");

    const renderItem = ({ item }: { item: MemberRow }) => {
        const age = computeAge(item.birthdate);

        return (
            <View style={styles.card}>
                <View style={styles.cardHeaderRow}>
                    <Text style={styles.memberName}>{fullName(item)}</Text>
                    <View style={styles.roleBadge}>
                        <Text style={styles.roleBadgeText}>{item.member_role}</Text>
                    </View>
                </View>

                {!!item.birthdate && (
                    <View style={styles.metaRow}>
                        <Ionicons name="calendar-outline" size={14} color="#777" />
                        <Text style={styles.metaText}>
                            {item.birthdate}
                            {age !== null ? ` (${age} yrs old)` : ""}
                        </Text>
                    </View>
                )}

                {!!item.qrcode_string && (
                    <View style={styles.metaRow}>
                        <Ionicons name="qr-code-outline" size={14} color="#777" />
                        <Text style={styles.metaText} numberOfLines={1}>
                            {item.qrcode_string}
                        </Text>
                    </View>
                )}
            </View>
        );
    };

    return (
        <View style={styles.safeArea}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={24} color="#fff" />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>Household Members</Text>
                    <Text style={styles.headerSubtitle}>
                        Household ID: {householdId}
                    </Text>
                </View>
            </View>

            {!!errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

            {loading ? (
                <ActivityIndicator color={PINK} style={{ marginTop: 40 }} />
            ) : members.length === 0 ? (
                <Text style={styles.emptyText}>
                    No additional members found for this household.
                </Text>
            ) : (
                <FlatList
                    data={members}
                    keyExtractor={(item) => item.member_id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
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
        backgroundColor: PINK,
        paddingTop: 50,
        paddingBottom: 16,
        paddingHorizontal: 16,
        gap: 12,
    },
    backButton: {
        width: 32,
        height: 32,
        justifyContent: "center",
        alignItems: "center",
    },
    headerTitle: {
        color: "#fff",
        fontSize: 18,
        fontWeight: "700",
    },
    headerSubtitle: {
        color: "#f3c6de",
        fontSize: 12,
        marginTop: 2,
    },
    errorText: {
        color: "#C0392B",
        fontSize: 13,
        fontWeight: "600",
        marginHorizontal: 16,
        marginTop: 12,
    },
    emptyText: {
        textAlign: "center",
        color: "#888",
        marginTop: 40,
        fontSize: 14,
        paddingHorizontal: 24,
    },
    listContent: {
        padding: 16,
        paddingBottom: 24,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    cardHeaderRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    memberName: {
        fontSize: 15,
        fontWeight: "700",
        color: "#222",
        flexShrink: 1,
    },
    roleBadge: {
        backgroundColor: "#e6f4f1",
        borderRadius: 12,
        paddingHorizontal: 10,
        paddingVertical: 4,
        marginLeft: 8,
    },
    roleBadgeText: {
        fontSize: 11,
        fontWeight: "700",
        color: PINK,
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginBottom: 4,
    },
    metaText: {
        fontSize: 13,
        color: "#666",
        flexShrink: 1,
    },
});
