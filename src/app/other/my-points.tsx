import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

type PointEntry = {
    id: string;
    label: string;
    date: string;
    points: number;
};

// Static muna — palitan ng fetched points history galing backend
const POINTS_HISTORY: PointEntry[] = [
    { id: "1", label: "Completed ride to Apalit", date: "July 14, 2026", points: 20 },
    { id: "2", label: "Completed ride to Candaba", date: "July 10, 2026", points: 15 },
    { id: "3", label: "Redeemed for discount voucher", date: "July 5, 2026", points: -50 },
    { id: "4", label: "Completed ride to Bacolor", date: "July 3, 2026", points: 10 },
];

const TOTAL_POINTS = POINTS_HISTORY.reduce((sum, e) => sum + e.points, 0);

export default function MyPoints() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Pressable onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                    </Pressable>
                    <Text style={styles.headerTitle}>My Points</Text>
                    <View style={{ width: 26 }} />
                </View>

                <View style={styles.balanceCard}>
                    <Ionicons name="star" size={28} color="#FFCB8E" />
                    <Text style={styles.balanceValue}>{TOTAL_POINTS}</Text>
                    <Text style={styles.balanceLabel}>Total Points</Text>
                </View>
            </View>

            <FlatList
                data={POINTS_HISTORY}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListHeaderComponent={
                    <Text style={styles.sectionTitle}>History</Text>
                }
                renderItem={({ item }) => (
                    <View style={styles.entryRow}>
                        <View style={styles.entryIconCircle}>
                            <Ionicons
                                name={item.points > 0 ? "add" : "remove"}
                                size={18}
                                color="#4A4C9E"
                            />
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text style={styles.entryLabel}>
                                {item.label}
                            </Text>
                            <Text style={styles.entryDate}>{item.date}</Text>
                        </View>

                        <Text
                            style={[
                                styles.entryPoints,
                                item.points < 0 && styles.entryPointsNegative,
                            ]}
                        >
                            {item.points > 0 ? "+" : ""}
                            {item.points}
                        </Text>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F5FA",
    },

    header: {
        backgroundColor: "#4A4C9E",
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

    balanceCard: {
        backgroundColor: "rgba(255,255,255,0.12)",
        borderRadius: 20,
        alignItems: "center",
        paddingVertical: 24,
        marginTop: 20,
    },

    balanceValue: {
        color: "#FFFFFF",
        fontSize: 36,
        fontWeight: "800",
        marginTop: 6,
    },

    balanceLabel: {
        color: "#E4E4F7",
        fontSize: 13,
        fontWeight: "500",
        marginTop: 2,
    },

    listContent: {
        padding: 20,
    },

    sectionTitle: {
        color: "#1A1A2E",
        fontSize: 15,
        fontWeight: "700",
        marginBottom: 12,
    },

    entryRow: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: "#E4E4F7",
    },

    entryIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#E4E4F7",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },

    entryLabel: {
        color: "#1A1A2E",
        fontSize: 14,
        fontWeight: "600",
    },

    entryDate: {
        color: "#5C5D8A",
        fontSize: 12,
        marginTop: 2,
    },

    entryPoints: {
        color: "#2E8B57",
        fontSize: 15,
        fontWeight: "800",
    },

    entryPointsNegative: {
        color: "#C0392B",
    },
});
