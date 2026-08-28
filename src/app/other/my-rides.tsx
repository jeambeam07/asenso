import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

type Ride = {
    id: string;
    from: string;
    to: string;
    date: string;
    fare: string;
    status: "Completed" | "Cancelled";
};

// Static muna — palitan ng fetched ride history galing backend
const RIDES: Ride[] = [
    {
        id: "1",
        from: "Angeles City",
        to: "Apalit",
        date: "July 14, 2026",
        fare: "₱ 1,050.00",
        status: "Completed",
    },
    {
        id: "2",
        from: "Mabalacat",
        to: "Candaba",
        date: "July 10, 2026",
        fare: "₱ 700.00",
        status: "Completed",
    },
    {
        id: "3",
        from: "San Fernando",
        to: "Bacolor",
        date: "July 3, 2026",
        fare: "₱ 500.00",
        status: "Cancelled",
    },
];

export default function MyRides() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Pressable onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                    </Pressable>
                    <Text style={styles.headerTitle}>My Rides</Text>
                    <View style={{ width: 26 }} />
                </View>
            </View>

            <FlatList
                data={RIDES}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No rides yet.</Text>
                }
                renderItem={({ item }) => (
                    <View style={styles.rideCard}>
                        <View style={styles.rideRow}>
                            <Ionicons
                                name="navigate"
                                size={18}
                                color="#4A4C9E"
                                style={{ marginRight: 10 }}
                            />
                            <Text style={styles.rideRoute}>
                                {item.from} → {item.to}
                            </Text>
                        </View>

                        <View style={styles.rideFooterRow}>
                            <Text style={styles.rideDate}>{item.date}</Text>
                            <Text
                                style={[
                                    styles.rideStatus,
                                    item.status === "Cancelled" &&
                                        styles.rideStatusCancelled,
                                ]}
                            >
                                {item.status}
                            </Text>
                        </View>

                        <Text style={styles.rideFare}>{item.fare}</Text>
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

    listContent: {
        padding: 20,
    },

    emptyText: {
        textAlign: "center",
        color: "#5C5D8A",
        marginTop: 40,
    },

    rideCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        borderWidth: 1,
        borderColor: "#E4E4F7",
    },

    rideRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },

    rideRoute: {
        color: "#1A1A2E",
        fontSize: 15,
        fontWeight: "700",
    },

    rideFooterRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
    },

    rideDate: {
        color: "#5C5D8A",
        fontSize: 12,
    },

    rideStatus: {
        color: "#2E8B57",
        fontSize: 12,
        fontWeight: "700",
    },

    rideStatusCancelled: {
        color: "#C0392B",
    },

    rideFare: {
        color: "#2E2F86",
        fontSize: 17,
        fontWeight: "800",
    },
});
