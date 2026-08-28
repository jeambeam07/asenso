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
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

type IoniconName = keyof typeof Ionicons.glyphMap;

// TODO: point this at your PHP backend.
// - Local device testing (XAMPP/WAMP): use your computer's LAN IP, e.g. "http://192.168.1.5/api"
// - Live hosting: use your domain, e.g. "https://asensosanjose.ph/api"
const API_BASE_URL =
    "https://dodgerblue-goldfinch-121962.hostingersite.com/api";

const PINK = "#d0177b";
const TEAL = "#37c9c9";
const ORANGE = "#e07a1f";

type EventRow = {
    event_id: string;
    event_name: string;
    event_date: string;
    end_date: string;
    status: string;
    created_at: string;
};

export default function Events() {
    const router = useRouter();

    const [events, setEvents] = useState<EventRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState("");

    // Create Event form state
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [eventName, setEventName] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchEvents();
    }, []);

    const fetchEvents = async () => {
        setLoading(true);
        setErrorMsg("");
        try {
            const response = await fetch(`${API_BASE_URL}/fetchEvent.php`);
            const text = await response.text();

            // fetchEvent.php returns "*" (plain string) when there are no rows,
            // otherwise it returns a raw JSON array of event rows.
            if (text.trim() === "*") {
                setEvents([]);
                return;
            }

            const data = JSON.parse(text);
            setEvents(Array.isArray(data) ? data : []);
        } catch (err) {
            setErrorMsg("Couldn't reach the server. Check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateEvent = async () => {
        if (!eventName.trim() || !startDate.trim() || !endDate.trim()) {
            setErrorMsg(
                "Please fill out event name, start date, and end date.",
            );
            return;
        }

        setSaving(true);
        setErrorMsg("");

        try {
            const body = new URLSearchParams();
            body.append("event_name", eventName.trim());
            body.append("event_date", startDate.trim());
            body.append("end_date", endDate.trim());

            const response = await fetch(`${API_BASE_URL}/createEvent.php`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: body.toString(),
            });

            const data = await response.json();

            if (data.status === "success") {
                setEventName("");
                setStartDate("");
                setEndDate("");
                setShowCreateForm(false);
                fetchEvents();
            } else {
                setErrorMsg(data.message || "Failed to create event.");
            }
        } catch (err) {
            setErrorMsg("Couldn't reach the server. Check your connection.");
        } finally {
            setSaving(false);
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
            active: true,
        },
        { key: "scan", label: "Scan", icon: "qr-code-outline", active: false },
        {
            key: "reports",
            label: "Reports",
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

            {/* Toggle buttons */}
            <View style={styles.toggleRow}>
                <TouchableOpacity
                    style={[
                        styles.toggleButton,
                        !showCreateForm && styles.toggleButtonActive,
                    ]}
                    onPress={() => setShowCreateForm(false)}
                >
                    <Text style={styles.toggleButtonText}>Event List</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.toggleButton,
                        showCreateForm && styles.toggleButtonActive,
                    ]}
                    onPress={() => setShowCreateForm(true)}
                >
                    <Ionicons
                        name="add-circle-outline"
                        size={18}
                        color="#fff"
                        style={{ marginRight: 6 }}
                    />
                    <Text style={styles.toggleButtonText}>Create Event</Text>
                </TouchableOpacity>
            </View>

            {!!errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

            {showCreateForm ? (
                <ScrollView
                    style={styles.scrollArea}
                    contentContainerStyle={styles.formContent}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.formCard}>
                        <Text style={styles.formLabel}>Event Name</Text>
                        <TextInput
                            style={styles.formInput}
                            placeholder="e.g. Event 3"
                            placeholderTextColor="#aaa"
                            value={eventName}
                            onChangeText={setEventName}
                            editable={!saving}
                        />

                        <Text style={styles.formLabel}>Start Date</Text>
                        <TextInput
                            style={styles.formInput}
                            placeholder="YYYY-MM-DD"
                            placeholderTextColor="#aaa"
                            value={startDate}
                            onChangeText={setStartDate}
                            editable={!saving}
                        />

                        <Text style={styles.formLabel}>End Date</Text>
                        <TextInput
                            style={styles.formInput}
                            placeholder="YYYY-MM-DD"
                            placeholderTextColor="#aaa"
                            value={endDate}
                            onChangeText={setEndDate}
                            editable={!saving}
                        />

                        <TouchableOpacity
                            style={styles.saveButton}
                            onPress={handleCreateEvent}
                            disabled={saving}
                            activeOpacity={0.85}
                        >
                            {saving ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.saveButtonText}>
                                    Save Event
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            ) : (
                <ScrollView
                    style={styles.scrollArea}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {loading ? (
                        <ActivityIndicator
                            color={PINK}
                            style={{ marginTop: 40 }}
                        />
                    ) : events.length === 0 ? (
                        <Text style={styles.emptyText}>No events yet.</Text>
                    ) : (
                        events.map((event) => (
                            <View key={event.event_id} style={styles.eventCard}>
                                <View style={styles.eventRow}>
                                    <Text style={styles.eventLabel}>
                                        Event Name :{" "}
                                    </Text>
                                    <Text style={styles.eventName}>
                                        {event.event_name}
                                    </Text>
                                </View>

                                <View style={styles.eventMetaRow}>
                                    <View>
                                        <Text style={styles.eventMeta}>
                                            Start date:{" "}
                                            <Text style={styles.eventMetaValue}>
                                                {event.event_date}
                                            </Text>
                                        </Text>
                                        <Text style={styles.eventMeta}>
                                            End date:{" "}
                                            <Text style={styles.eventMetaValue}>
                                                {event.end_date}
                                            </Text>
                                        </Text>
                                    </View>
                                    <Text style={styles.eventMeta}>
                                        Status:{" "}
                                        <Text style={styles.eventMetaValue}>
                                            {event.status || ""}
                                        </Text>
                                    </Text>
                                </View>

                                <TouchableOpacity
                                    style={styles.qrButton}
                                    onPress={() =>
                                        router.push(
                                            `/other/scan?eventId=${event.event_id}` as Href,
                                        )
                                    }
                                >
                                    <Text style={styles.qrButtonText}>
                                        Start Reading QR
                                    </Text>
                                </TouchableOpacity>

                                <View style={styles.eventActionsRow}>
                                    <TouchableOpacity
                                        style={styles.claimButton}
                                        onPress={() =>
                                            router.push(
                                                `/other/claim-list?eventId=${event.event_id}` as Href,
                                            )
                                        }
                                    >
                                        <Text style={styles.claimButtonText}>
                                            Claim List
                                        </Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.updateButton}
                                        onPress={() =>
                                            router.push(
                                                `/other/update-event?eventId=${event.event_id}` as Href,
                                            )
                                        }
                                    >
                                        <Text style={styles.updateButtonText}>
                                            Update Event
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    )}
                </ScrollView>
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
    toggleRow: {
        flexDirection: "row",
        paddingHorizontal: 16,
        paddingTop: 16,
        gap: 12,
    },
    toggleButton: {
        flex: 1,
        flexDirection: "row",
        backgroundColor: "#e9a6c8",
        borderRadius: 24,
        height: 46,
        justifyContent: "center",
        alignItems: "center",
    },
    toggleButtonActive: {
        backgroundColor: PINK,
    },
    toggleButtonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "700",
    },
    errorText: {
        color: "#C0392B",
        fontSize: 13,
        fontWeight: "600",
        marginHorizontal: 16,
        marginTop: 10,
    },
    scrollArea: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 24,
    },
    formContent: {
        padding: 16,
        paddingBottom: 24,
    },
    emptyText: {
        textAlign: "center",
        color: "#888",
        marginTop: 40,
        fontSize: 14,
    },
    eventCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    eventRow: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 6,
    },
    eventLabel: {
        fontSize: 14,
        color: "#555",
        fontWeight: "600",
    },
    eventName: {
        fontSize: 15,
        color: ORANGE,
        fontWeight: "700",
    },
    eventMetaRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 14,
    },
    eventMeta: {
        fontSize: 13,
        color: "#555",
    },
    eventMetaValue: {
        color: "#222",
        fontWeight: "600",
    },
    qrButton: {
        backgroundColor: TEAL,
        borderRadius: 10,
        height: 44,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 12,
    },
    qrButtonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "700",
    },
    eventActionsRow: {
        flexDirection: "row",
        gap: 12,
    },
    claimButton: {
        flex: 1,
        backgroundColor: PINK,
        borderRadius: 10,
        height: 44,
        justifyContent: "center",
        alignItems: "center",
    },
    claimButtonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "700",
    },
    updateButton: {
        flex: 1,
        backgroundColor: "#fff",
        borderRadius: 10,
        height: 44,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 1.5,
        borderColor: PINK,
    },
    updateButtonText: {
        color: PINK,
        fontSize: 14,
        fontWeight: "700",
    },
    formCard: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    formLabel: {
        fontSize: 13,
        color: "#555",
        fontWeight: "600",
        marginBottom: 6,
        marginTop: 12,
    },
    formInput: {
        borderWidth: 1,
        borderColor: "#e0e0e0",
        borderRadius: 8,
        paddingHorizontal: 14,
        height: 48,
        fontSize: 15,
        color: "#333",
    },
    saveButton: {
        backgroundColor: PINK,
        borderRadius: 24,
        height: 50,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 24,
    },
    saveButtonText: {
        color: "#fff",
        fontSize: 16,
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
