import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import Svg, { Path } from "react-native-svg";

type CityItem = {
    id: string;
    name: string;
};

// Static data muna — palitan na lang ito ng fetched data sa backend mamaya
const DROP_CITIES: CityItem[] = [
    { id: "1", name: "Apalit" },
    { id: "2", name: "Arayat" },
    { id: "3", name: "Bacolor" },
    { id: "4", name: "Candaba" },
    { id: "5", name: "Floridablanca" },
];

const PICKUP_CITIES: CityItem[] = [
    { id: "1", name: "Angeles City" },
    { id: "2", name: "Mabalacat" },
    { id: "3", name: "Magalang" },
    { id: "4", name: "San Fernando" },
    { id: "5", name: "Sto. Tomas" },
];

const STATUS_STEPS = ["Order Received", "In Transit", "Delivered"];

type OrderItem = {
    id: string;
    qty: number;
    name: string;
    price: number;
};

// Static muna — palitan ng fetched order data galing backend base sa city
const CITY_ORDERS: Record<string, OrderItem[]> = {
    "1": [
        { id: "1", qty: 10, name: "Ampalaya", price: 300 },
        { id: "2", qty: 10, name: "String Beans", price: 250 },
        { id: "3", qty: 10, name: "Tomato", price: 350 },
        { id: "4", qty: 20, name: "String Beans", price: 500 },
        { id: "5", qty: 20, name: "Tomato", price: 700 },
        { id: "6", qty: 30, name: "Tomato", price: 1050 },
        { id: "7", qty: 30, name: "Ube", price: 1470 },
    ],
};

export default function MapRoute() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<"drop" | "pickup">("drop");
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [orderSheetCity, setOrderSheetCity] = useState<CityItem | null>(null);
    const [orderFormVisible, setOrderFormVisible] = useState(false);
    const [toName, setToName] = useState("");
    const [riderName, setRiderName] = useState("");
    const [itemDesc, setItemDesc] = useState("");
    const [totalKilos, setTotalKilos] = useState("");
    const [qrVisible, setQrVisible] = useState(false);
    const [referenceNo, setReferenceNo] = useState("");
    const [successVisible, setSuccessVisible] = useState(false);

    const cities = activeTab === "drop" ? DROP_CITIES : PICKUP_CITIES;

    const toggleExpand = (id: string) => {
        setExpandedId(expandedId === id ? null : id);
    };

    const orderItems = orderSheetCity
        ? (CITY_ORDERS[orderSheetCity.id] ?? [])
        : [];
    const orderTotal = orderItems.reduce((sum, item) => sum + item.price, 0);

    const resetOrderForm = () => {
        setToName("");
        setRiderName("");
        setItemDesc("");
        setTotalKilos("");
    };

    const generateReferenceNo = () => {
        const group = (digits: number) =>
            Math.floor(Math.random() * Math.pow(10, digits))
                .toString()
                .padStart(digits, "0");
        return `REF${group(3)}-${group(3)}-${group(4)}`;
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Pressable onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                    </Pressable>
                    <Text style={styles.headerTitle}>Map Route</Text>
                    <View style={{ width: 26 }} />
                </View>

                <View style={styles.toggleWrapper}>
                    <Pressable
                        style={[
                            styles.toggleButton,
                            activeTab === "drop" && styles.toggleButtonActive,
                        ]}
                        onPress={() => setActiveTab("drop")}
                    >
                        <Text
                            style={[
                                styles.toggleText,
                                activeTab === "drop" && styles.toggleTextActive,
                            ]}
                        >
                            Drop
                        </Text>
                    </Pressable>

                    <Pressable
                        style={[
                            styles.toggleButton,
                            activeTab === "pickup" && styles.toggleButtonActive,
                        ]}
                        onPress={() => setActiveTab("pickup")}
                    >
                        <Text
                            style={[
                                styles.toggleText,
                                activeTab === "pickup" &&
                                    styles.toggleTextActive,
                            ]}
                        >
                            Pick-up
                        </Text>
                    </Pressable>
                </View>

                <View style={styles.waveContainer} pointerEvents="none">
                    <Svg
                        width="100%"
                        height="100%"
                        viewBox="0 0 440 60"
                        preserveAspectRatio="none"
                    >
                        <Path
                            d="M0,0 C110,60 330,0 440,30 L440,60 L0,60 Z"
                            fill="#8688C4"
                        />
                    </Svg>
                </View>
            </View>

            <ScrollView
                style={styles.listContainer}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            >
                {cities.map((city) => {
                    const isExpanded = expandedId === city.id;
                    return (
                        <View key={city.id}>
                            <View style={styles.cityRow}>
                                <Pressable
                                    style={styles.cityIconLabel}
                                    onPress={() => setOrderSheetCity(city)}
                                >
                                    <Ionicons
                                        name="location"
                                        size={18}
                                        color="#FFFFFF"
                                        style={styles.cityIcon}
                                    />
                                    <Text style={styles.cityName}>
                                        {city.name}
                                    </Text>
                                </Pressable>

                                <Pressable
                                    onPress={() => toggleExpand(city.id)}
                                >
                                    <Ionicons
                                        name={
                                            isExpanded
                                                ? "chevron-down"
                                                : "chevron-forward"
                                        }
                                        size={20}
                                        color="#FFFFFF"
                                    />
                                </Pressable>
                            </View>

                            {isExpanded && (
                                <View style={styles.statusPanel}>
                                    {STATUS_STEPS.map((step, index) => (
                                        <View
                                            key={step}
                                            style={styles.statusStep}
                                        >
                                            <View
                                                style={styles.statusIconColumn}
                                            >
                                                <View
                                                    style={
                                                        styles.statusCheckCircle
                                                    }
                                                >
                                                    <Ionicons
                                                        name="checkmark"
                                                        size={14}
                                                        color="#FFFFFF"
                                                    />
                                                </View>
                                                {index <
                                                    STATUS_STEPS.length - 1 && (
                                                    <View
                                                        style={
                                                            styles.statusLine
                                                        }
                                                    />
                                                )}
                                            </View>
                                            <Text style={styles.statusLabel}>
                                                {step}
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </View>
                    );
                })}
            </ScrollView>

            <View style={styles.bottomNav}>
                <View style={styles.bottomNavBar}>
                    <Pressable
                        style={styles.navItem}
                        onPress={() => router.push("/other/dashboard")}
                    >
                        <Ionicons name="home" size={26} color="#FFFFFF" />
                    </Pressable>

                    <View style={styles.navSpacer} />

                    <Pressable
                        style={styles.navItem}
                        onPress={() => console.log("Profile")}
                    >
                        <Ionicons name="person" size={24} color="#FFFFFF" />
                    </Pressable>
                </View>
            </View>

            <Pressable
                style={styles.centerButton}
                onPress={() => console.log("Track / Trip")}
            >
                <Ionicons name="location" size={34} color="#FFFFFF" />
                <View style={styles.centerButtonInnerCircle}>
                    <Ionicons name="bus" size={14} color="#4A4C9E" />
                </View>
            </Pressable>
            <Modal
                visible={!!orderSheetCity}
                transparent
                animationType="slide"
                onRequestClose={() => setOrderSheetCity(null)}
            >
                <Pressable
                    style={styles.sheetBackdrop}
                    onPress={() => setOrderSheetCity(null)}
                />

                <View style={styles.sheet}>
                    <View style={styles.sheetHandle} />

                    <View style={styles.sheetHeader}>
                        <Ionicons
                            name="location"
                            size={18}
                            color="#FFFFFF"
                            style={styles.cityIcon}
                        />
                        <Text style={styles.sheetHeaderText}>
                            {orderSheetCity?.name ?? "City"}
                        </Text>
                    </View>

                    <ScrollView style={styles.sheetList}>
                        {orderItems.map((item) => (
                            <View key={item.id} style={styles.sheetRow}>
                                <Text style={styles.sheetQty}>{item.qty}</Text>
                                <Text style={styles.sheetName}>
                                    {item.name}
                                </Text>
                                <Text style={styles.sheetPrice}>
                                    {item.price.toFixed(2)}
                                </Text>
                            </View>
                        ))}
                    </ScrollView>

                    <Text style={styles.sheetTotal}>
                        Total :{"  "}
                        <Text style={styles.sheetTotalAmount}>
                            ₱{" "}
                            {orderTotal.toLocaleString("en-US", {
                                minimumFractionDigits: 0,
                            })}
                        </Text>
                    </Text>

                    <Pressable
                        style={styles.confirmButton}
                        onPress={() => setOrderFormVisible(true)}
                    >
                        <Text style={styles.confirmButtonText}>Confirm</Text>
                    </Pressable>
                </View>
            </Modal>

            <Modal
                visible={orderFormVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setOrderFormVisible(false)}
            >
                <KeyboardAvoidingView
                    style={styles.formOverlay}
                    behavior={Platform.OS === "ios" ? "padding" : undefined}
                >
                    <Pressable
                        style={StyleSheet.absoluteFill}
                        onPress={() => setOrderFormVisible(false)}
                    />

                    <View style={styles.formCard}>
                        <View style={styles.formHeader}>
                            <Text style={styles.formHeaderText}>
                                Order Form
                            </Text>
                        </View>

                        <Text style={styles.formLabel}>To:</Text>
                        <TextInput
                            style={styles.formInput}
                            placeholder="Pedro Dela Cruz"
                            placeholderTextColor="#9A9AC7"
                            value={toName}
                            onChangeText={setToName}
                        />

                        <Text style={styles.formLabel}>Rider :</Text>
                        <TextInput
                            style={styles.formInput}
                            placeholder="Juan Dela Cruz"
                            placeholderTextColor="#9A9AC7"
                            value={riderName}
                            onChangeText={setRiderName}
                        />

                        <Text style={styles.formLabel}>Item :</Text>
                        <TextInput
                            style={styles.formInput}
                            placeholder="Kamatis, Talong, Kalabasa"
                            placeholderTextColor="#9A9AC7"
                            value={itemDesc}
                            onChangeText={setItemDesc}
                        />

                        <Text style={styles.formLabel}>Total Kilos(s);</Text>
                        <TextInput
                            style={styles.formInput}
                            placeholder="146"
                            placeholderTextColor="#9A9AC7"
                            value={totalKilos}
                            onChangeText={setTotalKilos}
                            keyboardType="numeric"
                        />

                        <View style={styles.formButtonRow}>
                            <Pressable
                                onPress={() => setOrderFormVisible(false)}
                            >
                                <Text style={styles.formCancelText}>
                                    Cancel
                                </Text>
                            </Pressable>

                            <Pressable
                                onPress={() => {
                                    const ref = generateReferenceNo();
                                    console.log("Order form submitted", {
                                        city: orderSheetCity?.name,
                                        toName,
                                        riderName,
                                        itemDesc,
                                        totalKilos,
                                        referenceNo: ref,
                                    });
                                    setReferenceNo(ref);
                                    setOrderFormVisible(false);
                                    setOrderSheetCity(null);
                                    setQrVisible(true);
                                }}
                            >
                                <LinearGradient
                                    colors={["#2E2F86", "#B7B9E9"]}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.formConfirmButton}
                                >
                                    <Text style={styles.formConfirmText}>
                                        Confirm
                                    </Text>
                                </LinearGradient>
                            </Pressable>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            <Modal
                visible={qrVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setQrVisible(false)}
            >
                <Pressable
                    style={styles.sheetBackdrop}
                    onPress={() => setQrVisible(false)}
                />

                <View style={styles.qrSheet}>
                    <View style={styles.sheetHandle} />

                    <Text style={styles.qrInstructions}>
                        Show this QR code as your gate pass for entry. Ensure
                        it&apos;s visible upon arrival.
                    </Text>

                    <View style={styles.qrCard}>
                        <QRCode
                            value={
                                referenceNo ||
                                `${riderName || "Juan Dela Cruz"}-${orderSheetCity?.name ?? ""}`
                            }
                            size={210}
                            backgroundColor="transparent"
                            color="#1A1A2E"
                        />

                        <Text style={styles.qrDriverName}>
                            {riderName || "Juan Dela Cruz"}
                        </Text>
                        <Text style={styles.qrFieldLabel}>
                            Driver&apos;s Name
                        </Text>

                        <Text style={styles.qrReferenceNo}>#{referenceNo}</Text>
                        <Text style={styles.qrFieldLabel}>Reference No.</Text>
                    </View>

                    <Pressable
                        style={styles.doneButtonWrapper}
                        onPress={() => setSuccessVisible(true)}
                    >
                        <LinearGradient
                            colors={["#2E2F86", "#B7B9E9"]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.doneButton}
                        >
                            <Text style={styles.doneButtonText}>DONE</Text>
                        </LinearGradient>
                    </Pressable>
                </View>
            </Modal>

            <Modal
                visible={successVisible}
                transparent
                animationType="fade"
                onRequestClose={() => {}}
            >
                <View style={styles.successOverlay}>
                    <View style={styles.successCheckCircle}>
                        <Ionicons name="checkmark" size={38} color="#FFFFFF" />
                    </View>

                    <View style={styles.successCard}>
                        <Text style={styles.successTitle}>Success!!</Text>
                        <Text style={styles.successMessage}>
                            Your order has benn delivered successfully to print
                            the recipient. Thank you for choosing our service!
                        </Text>

                        <Pressable
                            style={styles.successOkayWrapper}
                            onPress={() => {
                                setSuccessVisible(false);
                                setQrVisible(false);
                                resetOrderForm();
                                setReferenceNo("");
                            }}
                        >
                            <LinearGradient
                                colors={["#2E2F86", "#B7B9E9"]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.successOkayButton}
                            >
                                <Text style={styles.successOkayText}>OKAY</Text>
                            </LinearGradient>
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F0F0F5",
    },

    header: {
        backgroundColor: "#4A4C9E",
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 40,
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

    toggleWrapper: {
        flexDirection: "row",
        backgroundColor: "#D9D9EF",
        borderRadius: 25,
        marginTop: 24,
        padding: 4,
        alignSelf: "center",
        width: "80%",
    },

    toggleButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 20,
        alignItems: "center",
    },

    toggleButtonActive: {
        backgroundColor: "#2E2F86",
    },

    toggleText: {
        color: "#6B6D9E",
        fontSize: 15,
        fontWeight: "700",
    },

    toggleTextActive: {
        color: "#FFFFFF",
    },

    waveContainer: {
        position: "absolute",
        bottom: -1,
        left: 0,
        right: 0,
        height: 60,
    },

    listContainer: {
        flex: 1,
    },

    listContent: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 120,
    },

    cityRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#4A4C9E",
        borderRadius: 25,
        paddingVertical: 14,
        paddingHorizontal: 20,
        marginBottom: 12,
    },

    cityIconLabel: {
        flexDirection: "row",
        alignItems: "center",
    },

    cityIcon: {
        marginRight: 10,
    },

    cityName: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
    },

    bottomNav: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
    },

    bottomNavBar: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "rgba(74, 76, 158, 0.85)",
        height: 68,
        paddingHorizontal: 40,
        justifyContent: "space-between",
    },

    navItem: {
        justifyContent: "center",
        alignItems: "center",
    },

    navSpacer: {
        width: 70,
    },

    centerButton: {
        position: "absolute",
        bottom: 46,
        alignSelf: "center",
        width: 66,
        height: 66,
        borderRadius: 33,
        backgroundColor: "#4A4C9E",
        borderWidth: 4,
        borderColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
    },

    centerButtonInnerCircle: {
        position: "absolute",
        top: 18,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
    },
    statusPanel: {
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 16,
        marginBottom: 12,
        marginTop: -12,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
    },

    statusStep: {
        flexDirection: "row",
        alignItems: "flex-start",
    },

    statusIconColumn: {
        alignItems: "center",
        marginRight: 12,
    },

    statusCheckCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: "#2E2F86",
        justifyContent: "center",
        alignItems: "center",
    },

    statusLine: {
        width: 2,
        flex: 1,
        minHeight: 16,
        backgroundColor: "#2E2F86",
    },

    statusLabel: {
        color: "#1A1A2E",
        fontSize: 14,
        fontWeight: "500",
        marginTop: 3,
        marginBottom: 12,
    },
    sheetBackdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
    },

    sheet: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingTop: 10,
        paddingHorizontal: 20,
        paddingBottom: 30,
        maxHeight: "70%",
    },

    sheetHandle: {
        width: 50,
        height: 5,
        borderRadius: 3,
        backgroundColor: "#1A1A2E",
        alignSelf: "center",
        marginBottom: 16,
    },

    sheetHeader: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#4A4C9E",
        borderRadius: 25,
        paddingVertical: 12,
        paddingHorizontal: 20,
        marginBottom: 10,
    },

    sheetHeaderText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },

    sheetList: {
        maxHeight: 260,
    },

    sheetRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#E4E4F7",
    },

    sheetQty: {
        width: 40,
        color: "#2E2F86",
        fontSize: 14,
        fontWeight: "700",
    },

    sheetName: {
        flex: 1,
        color: "#1A1A2E",
        fontSize: 14,
        fontWeight: "500",
    },

    sheetPrice: {
        color: "#2E2F86",
        fontSize: 14,
        fontWeight: "700",
    },

    sheetTotal: {
        textAlign: "center",
        color: "#2E2F86",
        fontSize: 16,
        fontWeight: "600",
        marginTop: 16,
        marginBottom: 16,
    },

    sheetTotalAmount: {
        fontWeight: "800",
        textDecorationLine: "underline",
    },

    confirmButton: {
        backgroundColor: "#2E2F86",
        borderRadius: 25,
        paddingVertical: 14,
        alignItems: "center",
    },

    confirmButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },

    formOverlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 24,
    },

    formCard: {
        width: "100%",
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        padding: 20,
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 10,
    },

    formHeader: {
        backgroundColor: "#2E2F86",
        borderRadius: 20,
        paddingVertical: 12,
        alignItems: "center",
        marginBottom: 18,
    },

    formHeaderText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },

    formLabel: {
        color: "#1A1A2E",
        fontSize: 14,
        fontWeight: "700",
        marginBottom: 6,
    },

    formInput: {
        backgroundColor: "#D9D9F2",
        borderRadius: 12,
        paddingHorizontal: 14,
        height: 44,
        fontSize: 14,
        color: "#1A1A2E",
        marginBottom: 16,
    },

    formButtonRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 4,
    },

    formCancelText: {
        color: "#6B6D9E",
        fontSize: 15,
        fontWeight: "600",
    },

    formConfirmButton: {
        borderRadius: 22,
        paddingVertical: 12,
        paddingHorizontal: 36,
        alignItems: "center",
    },

    formConfirmText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
    },

    qrSheet: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#FFFFFF",
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingTop: 10,
        paddingHorizontal: 24,
        paddingBottom: 34,
        maxHeight: "85%",
    },

    qrInstructions: {
        color: "#2E2F86",
        fontSize: 16,
        fontWeight: "700",
        textAlign: "center",
        lineHeight: 22,
        marginTop: 8,
        marginBottom: 20,
    },

    qrCard: {
        width: "75%",
        alignSelf: "center",
        backgroundColor: "#D9D9F2",
        borderRadius: 20,
        paddingVertical: 28,
        paddingHorizontal: 20,
        alignItems: "center",
        marginBottom: 24,
    },

    qrDriverName: {
        color: "#1A1A2E",
        fontSize: 17,
        fontWeight: "700",
        marginTop: 20,
    },

    qrFieldLabel: {
        color: "#6B6D9E",
        fontSize: 12,
        fontWeight: "500",
        marginTop: 2,
        marginBottom: 14,
    },

    qrReferenceNo: {
        color: "#1A1A2E",
        fontSize: 16,
        fontWeight: "800",
    },

    doneButtonWrapper: {
        width: "55%",
        alignSelf: "center",
    },

    doneButton: {
        width: "100%",
        height: 52,
        borderRadius: 26,
        justifyContent: "center",
        alignItems: "center",
    },

    doneButtonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "700",
        letterSpacing: 1,
    },

    successOverlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 30,
        backgroundColor: "rgba(0,0,0,0.15)",
    },

    successCheckCircle: {
        width: 74,
        height: 74,
        borderRadius: 37,
        backgroundColor: "#2E2F86",
        borderWidth: 4,
        borderColor: "#FFFFFF",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: -37,
        zIndex: 2,
    },

    successCard: {
        width: "80%",
        backgroundColor: "#FFFFFF",
        borderRadius: 24,
        paddingTop: 50,
        paddingHorizontal: 24,
        paddingBottom: 24,
        alignItems: "center",
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 10,
    },

    successTitle: {
        color: "#2E2F86",
        fontSize: 35,
        fontWeight: "800",
        marginBottom: 12,
    },

    successMessage: {
        color: "#2E2F86",
        fontSize: 18,
        fontWeight: "500",
        textAlign: "center",
        lineHeight: 20,
        marginBottom: 22,
    },

    successOkayWrapper: {
        width: "50%",
    },

    successOkayButton: {
        width: "100%",
        height: 48,
        borderRadius: 24,
        justifyContent: "center",
        alignItems: "center",
    },

    successOkayText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
        letterSpacing: 1,
    },
});
