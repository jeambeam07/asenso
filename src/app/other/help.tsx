import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Linking,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

type FaqItem = {
    id: string;
    question: string;
    answer: string;
};

const FAQS: FaqItem[] = [
    {
        id: "1",
        question: "How do I track my delivery?",
        answer:
            "Go to Map Route from the dashboard and select the city to see the current status of your order.",
    },
    {
        id: "2",
        question: "How do I cancel an order?",
        answer:
            "Contact support through the options below as soon as possible. Orders already in transit may not be cancellable.",
    },
    {
        id: "3",
        question: "How do I earn points?",
        answer:
            "You earn points automatically every time you complete a ride or delivery through the app.",
    },
    {
        id: "4",
        question: "Paano ako makakapag-book ng sasakyan?",
        answer:
            "Pumunta sa Map Route, piliin ang Drop o Pick-up, tapos piliin ang lungsod na gusto mong puntahan.",
    },
];

export default function Help() {
    const router = useRouter();
    const [openId, setOpenId] = useState<string | null>(null);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Pressable onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                    </Pressable>
                    <Text style={styles.headerTitle}>Help</Text>
                    <View style={{ width: 26 }} />
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.sectionTitle}>
                    Frequently Asked Questions
                </Text>

                {FAQS.map((faq) => {
                    const isOpen = openId === faq.id;
                    return (
                        <Pressable
                            key={faq.id}
                            style={styles.faqCard}
                            onPress={() =>
                                setOpenId(isOpen ? null : faq.id)
                            }
                        >
                            <View style={styles.faqHeaderRow}>
                                <Text style={styles.faqQuestion}>
                                    {faq.question}
                                </Text>
                                <Ionicons
                                    name={isOpen ? "chevron-up" : "chevron-down"}
                                    size={18}
                                    color="#4A4C9E"
                                />
                            </View>

                            {isOpen && (
                                <Text style={styles.faqAnswer}>
                                    {faq.answer}
                                </Text>
                            )}
                        </Pressable>
                    );
                })}

                <Text style={styles.sectionTitle}>Contact Support</Text>
                <View style={styles.card}>
                    <Pressable
                        style={styles.contactRow}
                        onPress={() => Linking.openURL("tel:+639171234567")}
                    >
                        <Ionicons
                            name="call-outline"
                            size={20}
                            color="#4A4C9E"
                            style={{ marginRight: 12 }}
                        />
                        <Text style={styles.contactLabel}>
                            Call Support
                        </Text>
                        <Ionicons
                            name="chevron-forward"
                            size={18}
                            color="#9A9AC7"
                        />
                    </Pressable>

                    <Pressable
                        style={[styles.contactRow, { borderBottomWidth: 0 }]}
                        onPress={() =>
                            Linking.openURL(
                                "mailto:support@bagsakantransfer.com",
                            )
                        }
                    >
                        <Ionicons
                            name="mail-outline"
                            size={20}
                            color="#4A4C9E"
                            style={{ marginRight: 12 }}
                        />
                        <Text style={styles.contactLabel}>Email Support</Text>
                        <Ionicons
                            name="chevron-forward"
                            size={18}
                            color="#9A9AC7"
                        />
                    </Pressable>
                </View>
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

    faqCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#E4E4F7",
        padding: 14,
        marginBottom: 10,
    },

    faqHeaderRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    faqQuestion: {
        flex: 1,
        color: "#1A1A2E",
        fontSize: 14,
        fontWeight: "700",
        marginRight: 10,
    },

    faqAnswer: {
        color: "#5C5D8A",
        fontSize: 13,
        lineHeight: 18,
        marginTop: 10,
    },

    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#E4E4F7",
    },

    contactRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F7",
    },

    contactLabel: {
        flex: 1,
        color: "#1A1A2E",
        fontSize: 14,
        fontWeight: "600",
    },
});
