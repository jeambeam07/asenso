import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

type Review = {
    id: string;
    reviewer: string;
    rating: number;
    comment: string;
    date: string;
};

// Static muna — palitan ng fetched reviews galing backend
const REVIEWS: Review[] = [
    {
        id: "1",
        reviewer: "Maria Santos",
        rating: 5,
        comment: "Very punctual and the vegetables arrived fresh. Will book again!",
        date: "July 14, 2026",
    },
    {
        id: "2",
        reviewer: "Pedro Reyes",
        rating: 4,
        comment: "Good service overall, driver was polite.",
        date: "July 9, 2026",
    },
    {
        id: "3",
        reviewer: "Ana Lopez",
        rating: 5,
        comment: "Sobrang bilis ng delivery, salamat po!",
        date: "July 2, 2026",
    },
];

const AVERAGE_RATING =
    REVIEWS.reduce((sum, r) => sum + r.rating, 0) / REVIEWS.length;

function Stars({ rating }: { rating: number }) {
    return (
        <View style={{ flexDirection: "row" }}>
            {[1, 2, 3, 4, 5].map((i) => (
                <Ionicons
                    key={i}
                    name={i <= rating ? "star" : "star-outline"}
                    size={14}
                    color="#FFCB8E"
                    style={{ marginRight: 2 }}
                />
            ))}
        </View>
    );
}

export default function Reviews() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Pressable onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                    </Pressable>
                    <Text style={styles.headerTitle}>Reviews</Text>
                    <View style={{ width: 26 }} />
                </View>

                <View style={styles.summaryCard}>
                    <Text style={styles.summaryValue}>
                        {AVERAGE_RATING.toFixed(1)}
                    </Text>
                    <Stars rating={Math.round(AVERAGE_RATING)} />
                    <Text style={styles.summaryLabel}>
                        Based on {REVIEWS.length} reviews
                    </Text>
                </View>
            </View>

            <FlatList
                data={REVIEWS}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => (
                    <View style={styles.reviewCard}>
                        <View style={styles.reviewHeaderRow}>
                            <Text style={styles.reviewerName}>
                                {item.reviewer}
                            </Text>
                            <Text style={styles.reviewDate}>{item.date}</Text>
                        </View>
                        <Stars rating={item.rating} />
                        <Text style={styles.reviewComment}>
                            {item.comment}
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

    summaryCard: {
        backgroundColor: "rgba(255,255,255,0.12)",
        borderRadius: 20,
        alignItems: "center",
        paddingVertical: 20,
        marginTop: 20,
    },

    summaryValue: {
        color: "#FFFFFF",
        fontSize: 32,
        fontWeight: "800",
        marginBottom: 6,
    },

    summaryLabel: {
        color: "#E4E4F7",
        fontSize: 12,
        marginTop: 6,
    },

    listContent: {
        padding: 20,
    },

    reviewCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E4E4F7",
    },

    reviewHeaderRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 6,
    },

    reviewerName: {
        color: "#1A1A2E",
        fontSize: 14,
        fontWeight: "700",
    },

    reviewDate: {
        color: "#5C5D8A",
        fontSize: 11,
    },

    reviewComment: {
        color: "#3A3A5A",
        fontSize: 13,
        lineHeight: 18,
        marginTop: 8,
    },
});
