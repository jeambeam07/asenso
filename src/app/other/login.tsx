import { Ionicons } from "@expo/vector-icons"; // palitan ng ibang icon lib kung hindi Expo
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

// TODO: point this at your PHP backend.
// - Local device testing (XAMPP/WAMP): use your computer's LAN IP, e.g. "http://192.168.1.5/api"
//   ("http://localhost/..." will NOT work from a phone/emulator)
// - Live hosting: use your domain, e.g. "https://asensosanjose.ph/api"
const API_BASE_URL =
    "https://dodgerblue-goldfinch-121962.hostingersite.com/api"; // <-- palitan ng tamang domain mo (dati bagsakanph.com yung nasa'yo)
//const API_BASE_URL = "https://bagsakanph.com/api";
export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const router = useRouter();

    const handleLogin = async () => {
        if (!username.trim() || !password) {
            setErrorMsg("Please enter your username and password.");
            return;
        }

        setErrorMsg("");
        setLoading(true);

        try {
            const body = new URLSearchParams();
            body.append("username", username.trim());
            body.append("password", password);

            const response = await fetch(`${API_BASE_URL}/login.php`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                body: body.toString(),
            });

            const data = await response.json();

            if (data.status === "success") {
                // TODO: persist data.user_id (and other fields) so other
                // screens know who's logged in — e.g. AsyncStorage or a
                // small auth context.
                router.push("/other/dashboard");
            } else {
                setErrorMsg(data.message || "Login failed. Please try again.");
            }
        } catch (err) {
            setErrorMsg("Couldn't reach the server. Check your connection.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Logo mo na (kasama na ang ASENSO SAN JOSEÑO wordmark) */}
                    <View style={styles.logoContainer}>
                        <Image
                            source={require("../../../assets/images/asenso-logo.png")} // palitan ng path ng logo mo
                            style={styles.logo}
                            resizeMode="contain"
                        />
                        <Text style={styles.tagline}>
                            One City - One Data - One service
                        </Text>
                    </View>

                    {/* Form */}
                    <View style={styles.formContainer}>
                        <View style={styles.inputWrapper}>
                            <Ionicons
                                name="person-outline"
                                size={20}
                                color="#9a9a9a"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Username..."
                                placeholderTextColor="#9a9a9a"
                                value={username}
                                onChangeText={setUsername}
                                autoCapitalize="none"
                                editable={!loading}
                            />
                        </View>

                        <View style={styles.inputWrapper}>
                            <Ionicons
                                name="lock-closed-outline"
                                size={20}
                                color="#9a9a9a"
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.input}
                                placeholder="Password..."
                                placeholderTextColor="#9a9a9a"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                editable={!loading}
                            />
                            <TouchableOpacity
                                onPress={() => setShowPassword(!showPassword)}
                            >
                                <Ionicons
                                    name={
                                        showPassword
                                            ? "eye-off-outline"
                                            : "eye-outline"
                                    }
                                    size={20}
                                    color="#9a9a9a"
                                />
                            </TouchableOpacity>
                        </View>

                        {!!errorMsg && (
                            <Text style={styles.errorText}>{errorMsg}</Text>
                        )}

                        <TouchableOpacity
                            style={styles.loginButton}
                            onPress={handleLogin}
                            activeOpacity={0.8}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.loginButtonText}>
                                    Login
                                </Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.helpLink}>
                            <Text style={styles.helpText}>
                                Need help? Contact IT Office
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.footerText}>
                        2026 City Government of San Jose
                    </Text>
                    <View style={styles.footerBottomRow}>
                        <Text style={styles.footerText}>
                            Data Privacy Act Compliant
                        </Text>
                        <Image
                            source={require("../../../assets/images/vertex.png")} // palitan ng path ng vertex logo mo
                            style={styles.vertexLogo}
                            resizeMode="contain"
                        />
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const PINK = "#d0177b";

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#ffffff",
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 24,
        paddingTop: 80,
    },
    logoContainer: {
        alignItems: "center",
        marginTop: 20,
        marginBottom: 50,
    },
    logo: {
        width: 220,
        height: 160,
    },
    tagline: {
        fontSize: 13,
        color: "#555",
        marginTop: 8,
    },
    formContainer: {
        width: "100%",
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#e0e0e0",
        borderRadius: 8,
        paddingHorizontal: 14,
        height: 52,
        marginBottom: 16,
        backgroundColor: "#fff",
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: "#333",
    },
    errorText: {
        color: "#C0392B",
        fontSize: 13,
        fontWeight: "600",
        marginBottom: 12,
    },
    loginButton: {
        backgroundColor: PINK,
        borderRadius: 30,
        height: 54,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 8,
        shadowColor: PINK,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 4,
    },
    loginButtonText: {
        color: "#fff",
        fontSize: 17,
        fontWeight: "700",
    },
    helpLink: {
        marginTop: 20,
        alignItems: "center",
    },
    helpText: {
        color: "#444",
        fontSize: 14,
    },
    footer: {
        alignItems: "center",
        paddingVertical: 14,
        backgroundColor: "#f4f4f4",
        borderTopWidth: 1,
        borderTopColor: "#e5e5e5",
    },
    footerText: {
        fontSize: 11,
        color: "#666",
    },
    footerBottomRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 2,
    },
    vertexLogo: {
        width: 60,
        height: 20,
        marginLeft: 6,
    },
});
