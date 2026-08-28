import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
    Image,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import Svg, { Path } from "react-native-svg";

// TODO: point this at your PHP backend.
// - Local device testing (XAMPP/WAMP): use your computer's LAN IP, e.g. "http://192.168.1.5/api"
//   ("http://localhost/..." will NOT work from a phone/emulator)
// - Live hosting: use your domain, e.g. "https://bagsakantransfer.com/api"
const API_BASE_URL = "https://bagsakanph.com/api";

export default function Login() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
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
                // TODO: persist data.driver_id (and other fields) so other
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
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <View style={styles.topContent}>
                <Image
                    source={require("../../../assets/images/LOGO-1.png")}
                    style={styles.logo}
                />

                <Text style={styles.title}>BAGSAKAN</Text>
                <Text style={styles.subtitle}>TRANSFER LOGISTIC</Text>

                <Text style={styles.helperText}>
                    Enter your credential for login.
                </Text>

                <View style={styles.inputWrapper}>
                    <Ionicons
                        name="person-outline"
                        size={20}
                        color="#2E2F86"
                        style={styles.inputIcon}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Username"
                        placeholderTextColor="#9A9AC7"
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
                        color="#2E2F86"
                        style={styles.inputIcon}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor="#9A9AC7"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        editable={!loading}
                    />
                </View>

                {!!errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

                <Pressable
                    onPress={() => console.log("Forgot password")}
                    style={styles.forgotWrapper}
                >
                    <Text style={styles.forgotText}>Forgot password?</Text>
                </Pressable>

                <Pressable
                    onPress={handleLogin}
                    disabled={loading}
                    android_ripple={{ color: "#ffffff33" }}
                    style={styles.loginButtonWrapper}
                >
                    <LinearGradient
                        colors={["#2E2F86", "#B7B9E9"]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.loginButton}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.loginButtonText}>LOGIN</Text>
                        )}
                    </LinearGradient>
                </Pressable>
            </View>

            <View style={styles.waveContainer} pointerEvents="none">
                <Svg
                    width="100%"
                    height="100%"
                    viewBox="0 0 440 260"
                    preserveAspectRatio="none"
                >
                    <Path
                        d="M0,60 C110,120 330,0 440,60 L440,260 L0,260 Z"
                        fill="#D9D9EF"
                    />
                    <Path
                        d="M0,110 C130,180 310,50 440,110 L440,260 L0,260 Z"
                        fill="#8688C4"
                    />
                    <Path
                        d="M0,150 C120,220 320,90 440,150 L440,260 L0,260 Z"
                        fill="#4A4C9E"
                    />
                </Svg>
            </View>

            <View style={styles.signupContainer}>
                <Text style={styles.signupText}>Do you have an Account? </Text>
                <Pressable onPress={() => console.log("Sign Up")}>
                    <Text style={styles.signupLink}>Sign Up</Text>
                </Pressable>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
        justifyContent: "space-between",
    },

    topContent: {
        alignItems: "center",
        paddingHorizontal: 30,
        paddingTop: 70,
        zIndex: 2,
    },

    logo: {
        width: 130,
        height: 130,
        resizeMode: "contain",
        marginBottom: 10,
    },

    title: {
        color: "#1A1A2E",
        fontSize: 30,
        fontWeight: "700",
        letterSpacing: 2,
    },

    subtitle: {
        color: "#3A3A5A",
        fontSize: 14,
        fontWeight: "500",
        letterSpacing: 3,
        marginTop: 4,
    },

    helperText: {
        color: "#2E2F86",
        fontSize: 14,
        fontWeight: "500",
        marginTop: 16,
        marginBottom: 24,
    },

    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        width: "100%",
        backgroundColor: "#E4E4F7",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#C7C7EA",
        paddingHorizontal: 14,
        marginBottom: 16,
        height: 52,
    },

    inputIcon: {
        marginRight: 10,
    },

    input: {
        flex: 1,
        fontSize: 15,
        color: "#1A1A2E",
    },

    errorText: {
        color: "#C0392B",
        fontSize: 13,
        fontWeight: "600",
        alignSelf: "flex-start",
        marginBottom: 12,
    },

    forgotWrapper: {
        alignSelf: "flex-end",
        marginBottom: 40,
    },

    forgotText: {
        color: "#2E2F86",
        fontSize: 13,
        fontWeight: "500",
        textDecorationLine: "underline",
    },

    loginButtonWrapper: {
        width: "100%",
        marginBottom: 20,
    },

    loginButton: {
        width: "100%",
        height: 52,
        borderRadius: 26,
        justifyContent: "center",
        alignItems: "center",
    },

    loginButtonText: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "600",
        letterSpacing: 1,
    },

    waveContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 260,
        zIndex: 0,
    },

    signupContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        paddingBottom: 36,
        zIndex: 2,
    },

    signupText: {
        color: "#FFFFFF",
        fontSize: 14,
    },

    signupLink: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
        textDecorationLine: "underline",
    },
});
