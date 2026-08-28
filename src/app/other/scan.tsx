import { Ionicons } from "@expo/vector-icons"; // palitan ng ibang icon lib kung hindi Expo
import { CameraView, useCameraPermissions } from "expo-camera";
import { Href, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// TODO: point this at your PHP backend.
const API_BASE_URL =
    "https://dodgerblue-goldfinch-121962.hostingersite.com/api";
// TODO: palitan ng tamang filename ng PHP mo kung iba ang tawag dito
const MATCH_ENDPOINT = "fetchNamelist.php";
// TODO: palitan ng tamang filename ng PHP mo kung iba ang tawag dito (submit_claim.php ang binigay mo)
const SUBMIT_CLAIM_ENDPOINT = "submit_claim.php";

const PINK = "#d0177b";
const TEAL = "#37c9c9";

type IoniconName = keyof typeof Ionicons.glyphMap;

type MatchedMember = {
    member_id: string;
    household_id: string;
    full_name: string;
    birthdate: string;
    role: string;
    allowed_claim: number;
};

export default function ScanQR() {
    const router = useRouter();
    const { eventId, eventName } = useLocalSearchParams<{
        eventId: string;
        eventName?: string;
    }>();

    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);
    const [scannedValue, setScannedValue] = useState("");

    const [matching, setMatching] = useState(false);
    const [matchedMembers, setMatchedMembers] = useState<MatchedMember[]>([]);
    const [errorMsg, setErrorMsg] = useState("");

    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [submitMsg, setSubmitMsg] = useState("");

    const handleBarcodeScanned = ({ data }: { data: string }) => {
        if (scanned) return; // huwag na tumawag ulit habang may hawak na resulta
        setScanned(true);
        setScannedValue(data); // ito yung qr_code na kailangan din ng submitClaim.php
        matchQR(data);
    };

    const matchQR = async (qrValue: string) => {
        setMatching(true);
        setErrorMsg("");
        setSubmitMsg("");
        setMatchedMembers([]);
        setSelectedIds([]);
        try {
            const body = new URLSearchParams();
            body.append("qr", qrValue);

            const response = await fetch(`${API_BASE_URL}/${MATCH_ENDPOINT}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: body.toString(),
            });

            const rawText = await response.text();

            if (!response.ok) {
                setErrorMsg(`Server error ${response.status}.`);
                return;
            }

            const data = JSON.parse(rawText);

            if (!Array.isArray(data) || data.length === 0) {
                setErrorMsg(
                    "Walang household member na tumugma sa QR code na ito.",
                );
                return;
            }

            setMatchedMembers(data);
        } catch (err) {
            setErrorMsg("Couldn't reach the server. Check your connection.");
        } finally {
            setMatching(false);
        }
    };

    const toggleSelect = (memberId: string) => {
        setSelectedIds((prev) =>
            prev.includes(memberId)
                ? prev.filter((id) => id !== memberId)
                : [...prev, memberId],
        );
    };

    const handleSubmit = async () => {
        if (selectedIds.length === 0) return;

        setSubmitting(true);
        setSubmitMsg("");
        try {
            const body = new URLSearchParams();
            body.append("qr", scannedValue);
            body.append("event_id", String(eventId));
            body.append("member_ids", JSON.stringify(selectedIds));

            const response = await fetch(
                `${API_BASE_URL}/${SUBMIT_CLAIM_ENDPOINT}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                    body: body.toString(),
                },
            );

            const rawText = await response.text();

            if (!response.ok) {
                setSubmitMsg(`Server error ${response.status}.`);
                return;
            }

            const data = JSON.parse(rawText);

            if (data.status === "success") {
                setSubmitMsg(
                    `Successfully claimed! (${data.total_claims} claim/s)`,
                );
                setTimeout(() => handleScanAgain(), 1200);
            } else {
                // "QR not found", "Incomplete data",
                // "This household already claimed this event", atbp.
                setSubmitMsg(data.message || "Failed to submit claim.");
            }
        } catch (err) {
            setSubmitMsg("Couldn't reach the server. Check your connection.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleScanAgain = () => {
        setScanned(false);
        setMatchedMembers([]);
        setSelectedIds([]);
        setErrorMsg("");
        setSubmitMsg("");
    };

    const handleBack = () => {
        // pag-navigate palayo ang nagpapawala/nag-uunmount sa CameraView,
        // kaya awtomatikong napapatay ang scanner
        router.back();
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
        { key: "scan", label: "Scan", icon: "qr-code-outline", active: true },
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

    const renderMember = ({ item }: { item: MatchedMember }) => {
        const isSelected = selectedIds.includes(item.member_id);
        const isHead = item.role?.toLowerCase() === "head";

        return (
            <TouchableOpacity
                style={styles.memberRow}
                activeOpacity={0.7}
                onPress={() => toggleSelect(item.member_id)}
            >
                <View
                    style={[
                        styles.checkbox,
                        isSelected && styles.checkboxChecked,
                    ]}
                >
                    {isSelected && (
                        <Ionicons name="checkmark" size={16} color="#fff" />
                    )}
                </View>

                <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>{item.full_name}</Text>
                    <View style={styles.memberTagsRow}>
                        <View
                            style={[
                                styles.roleTag,
                                isHead
                                    ? styles.roleTagHead
                                    : styles.roleTagMember,
                            ]}
                        >
                            <Text style={styles.roleTagText}>
                                {isHead ? "Head" : "Member"}
                            </Text>
                        </View>
                        <Text style={styles.allowedClaimText}>
                            Allowed to claim: {item.allowed_claim}
                        </Text>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    // Hindi pa alam ng app kung meron/walang camera permission
    if (!permission) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator color={PINK} />
            </View>
        );
    }

    // Wala pang pumapayag na permission
    if (!permission.granted) {
        return (
            <View style={styles.centerContainer}>
                <TouchableOpacity
                    onPress={handleBack}
                    style={styles.backButtonFloating}
                >
                    <Ionicons name="chevron-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Ionicons name="camera-outline" size={48} color={PINK} />
                <Text style={styles.permissionText}>
                    Kailangan ng access sa camera para makapag-scan ng QR code.
                </Text>
                <TouchableOpacity
                    style={styles.permissionButton}
                    onPress={requestPermission}
                >
                    <Text style={styles.permissionButtonText}>
                        Allow Camera Access
                    </Text>
                </TouchableOpacity>
            </View>
        );
    }

    // Camera view — bago pa naka-scan
    if (!scanned) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={handleBack}
                        style={styles.backButton}
                    >
                        <Ionicons name="chevron-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Scan QR Code</Text>
                </View>

                <View style={styles.cameraWrapper}>
                    <CameraView
                        style={styles.camera}
                        facing="back"
                        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                        onBarcodeScanned={handleBarcodeScanned}
                    />
                    <View style={styles.overlay} pointerEvents="none">
                        <View style={styles.scanFrame} />
                        <Text style={styles.scanHint}>
                            Ilagay ang QR code sa loob ng frame
                        </Text>
                    </View>
                </View>
            </View>
        );
    }

    // Resulta pagkatapos ma-scan — checklist UI
    return (
        <View style={styles.resultSafeArea}>
            {/* Header */}
            <View style={styles.resultHeader}>
                <Image
                    source={require("../../../assets/images/asenso-logo-small.png")} // palitan ng path ng logo mo
                    style={styles.headerLogo}
                    resizeMode="contain"
                />
                <TouchableOpacity style={styles.profileButton}>
                    <Ionicons name="person-outline" size={22} color={PINK} />
                </TouchableOpacity>
            </View>

            <Text style={styles.eventNameTitle}>
                {eventName || "Name Of Event"}
            </Text>

            <View style={styles.resultBody}>
                {matching ? (
                    <ActivityIndicator color={PINK} style={{ marginTop: 40 }} />
                ) : errorMsg ? (
                    <View style={styles.centerInline}>
                        <Ionicons
                            name="close-circle"
                            size={48}
                            color="#C0392B"
                        />
                        <Text style={styles.errorText}>{errorMsg}</Text>
                    </View>
                ) : (
                    <View style={styles.listCard}>
                        <FlatList
                            data={matchedMembers}
                            keyExtractor={(item) => item.member_id}
                            renderItem={renderMember}
                            showsVerticalScrollIndicator={false}
                        />
                    </View>
                )}

                {!!submitMsg && (
                    <Text
                        style={[
                            styles.submitMsg,
                            submitMsg.startsWith("Successfully claimed") &&
                                styles.submitMsgSuccess,
                        ]}
                    >
                        {submitMsg}
                    </Text>
                )}
            </View>

            {/* Action buttons */}
            <View style={styles.actionsWrapper}>
                <TouchableOpacity
                    style={[
                        styles.submitButton,
                        selectedIds.length === 0 && styles.submitButtonDisabled,
                    ]}
                    onPress={handleSubmit}
                    disabled={selectedIds.length === 0 || submitting}
                >
                    {submitting ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.submitButtonText}>Submit</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.scanAgainButton}
                    onPress={handleScanAgain}
                >
                    <Ionicons
                        name="refresh"
                        size={16}
                        color="#fff"
                        style={{ marginRight: 6 }}
                    />
                    <Text style={styles.scanAgainText}>Scan Again</Text>
                </TouchableOpacity>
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
        </View>
    );
}

const FRAME_SIZE = 240;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#000",
    },
    centerContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
        paddingHorizontal: 32,
        gap: 16,
    },
    backButtonFloating: {
        position: "absolute",
        top: 50,
        left: 16,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: PINK,
        justifyContent: "center",
        alignItems: "center",
    },
    permissionText: {
        textAlign: "center",
        fontSize: 15,
        color: "#444",
    },
    permissionButton: {
        backgroundColor: PINK,
        borderRadius: 24,
        paddingHorizontal: 24,
        height: 48,
        justifyContent: "center",
        alignItems: "center",
    },
    permissionButtonText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "700",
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
    camera: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    cameraWrapper: {
        flex: 1,
        position: "relative",
    },
    overlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0,0,0,0.25)",
    },
    scanFrame: {
        width: FRAME_SIZE,
        height: FRAME_SIZE,
        borderWidth: 3,
        borderColor: TEAL,
        borderRadius: 16,
        backgroundColor: "transparent",
    },
    scanHint: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
        marginTop: 20,
        textAlign: "center",
        paddingHorizontal: 24,
    },

    // ----- Result / checklist screen -----
    resultSafeArea: {
        flex: 1,
        backgroundColor: "#f2f2f2",
    },
    resultHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 12,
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
    eventNameTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#222",
        textAlign: "center",
        marginBottom: 16,
    },
    resultBody: {
        flex: 1,
        paddingHorizontal: 16,
    },
    centerInline: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 24,
    },
    errorText: {
        color: "#C0392B",
        fontSize: 15,
        fontWeight: "600",
        textAlign: "center",
    },
    listCard: {
        flex: 1,
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: 12,
    },
    memberRow: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#e5e5e5",
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 12,
        marginBottom: 10,
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 5,
        borderWidth: 2,
        borderColor: "#ccc",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    checkboxChecked: {
        backgroundColor: TEAL,
        borderColor: TEAL,
    },
    memberInfo: {
        flex: 1,
    },
    memberName: {
        fontSize: 14,
        fontWeight: "700",
        color: "#222",
        marginBottom: 4,
    },
    memberTagsRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        flexWrap: "wrap",
    },
    roleTag: {
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    roleTagHead: {
        backgroundColor: "#fce4f1",
    },
    roleTagMember: {
        backgroundColor: "#e6f4f1",
    },
    roleTagText: {
        fontSize: 10,
        fontWeight: "700",
        color: PINK,
    },
    allowedClaimText: {
        fontSize: 11,
        color: "#777",
    },
    submitMsg: {
        textAlign: "center",
        color: "#C0392B",
        fontSize: 13,
        fontWeight: "600",
        marginTop: 10,
    },
    submitMsgSuccess: {
        color: "#1E8E5A",
    },
    actionsWrapper: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 8,
        gap: 12,
    },
    submitButton: {
        backgroundColor: TEAL,
        borderRadius: 24,
        height: 50,
        justifyContent: "center",
        alignItems: "center",
    },
    submitButtonDisabled: {
        opacity: 0.5,
    },
    submitButtonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
    },
    scanAgainButton: {
        flexDirection: "row",
        backgroundColor: TEAL,
        borderRadius: 24,
        height: 46,
        justifyContent: "center",
        alignItems: "center",
    },
    scanAgainText: {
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
