import { Ionicons } from "@expo/vector-icons"; // palitan ng ibang icon lib kung hindi Expo
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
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
const API_BASE_URL =
  "https://dodgerblue-goldfinch-121962.hostingersite.com/api";
// TODO: palitan ng tamang filename ng PHP mo kung iba ang tawag dito
const UPDATE_PERSONAL_ENDPOINT = "updatePersonalInfo.php";
// TODO: palitan ng tamang filename ng PHP mo kung iba ang tawag dito
const UPDATE_PASSWORD_ENDPOINT = "updatePassword.php";

const PINK = "#d0177b";
const TEAL = "#37c9c9";
const ORANGE = "#F7941D";

type Tab = "personal" | "password";

export default function PersonalInfo() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("personal");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Ino-load na galing sa AsyncStorage (data ng naka-login na user) sa
  // useEffect sa ibaba, hindi na hardcoded/placeholder values.
  const [userId, setUserId] = useState("");
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState("");
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    loadUserInfo();
  }, []);

  const loadUserInfo = async () => {
    try {
      const [
        storedId,
        storedUsername,
        storedFirstName,
        storedLastName,
        storedRole,
      ] = await Promise.all([
        AsyncStorage.getItem("user_id"),
        AsyncStorage.getItem("username"),
        AsyncStorage.getItem("user_firstname"),
        AsyncStorage.getItem("user_lastname"),
        AsyncStorage.getItem("user_role"),
      ]);

      setUserId(storedId || "");
      setUsername(storedUsername || "");
      setFirstName(storedFirstName || "");
      setLastName(storedLastName || "");
      setRole(storedRole || "");
    } catch (err) {
      console.log("[PersonalInfo] Failed to load user info:", err);
    } finally {
      setLoadingUser(false);
    }
  };

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Show/hide state ng bawat password field — hiwalay-hiwalay para
  // makapag-toggle ang user sa isa nang hindi naa-apektuhan ang iba.
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleUpdatePersonal = async () => {
    setMessage("");
    setSaving(true);
    try {
      const body = new URLSearchParams();
      body.append("admin_id", userId);
      body.append("username", username.trim());
      body.append("first_name", firstName.trim());
      body.append("last_name", lastName.trim());
      body.append("role", role.trim());

      const url = `${API_BASE_URL}/${UPDATE_PERSONAL_ENDPOINT}`;
      console.log("[PersonalInfo] Sending body:", body.toString());
      console.log("[PersonalInfo] URL:", url);

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      });

      const rawText = await response.text();
      console.log("[PersonalInfo] HTTP status:", response.status);
      console.log("[PersonalInfo] Raw response:", rawText);

      if (!response.ok) {
        setMessage(`Server error ${response.status}.`);
        return;
      }

      let data: any;
      try {
        data = JSON.parse(rawText);
      } catch (parseErr) {
        console.log("[PersonalInfo] JSON parse failed:", parseErr);
        setMessage("Server didn't return valid JSON. Check console.");
        return;
      }

      if (data.status === "success") {
        setMessage("Personal info updated.");
        // I-refresh ang naka-store na copy para consistent sa buong
        // app (hal. Settings screen) kapag bumalik doon ang user.
        await AsyncStorage.multiSet([
          ["username", username.trim()],
          ["user_firstname", firstName.trim()],
          ["user_lastname", lastName.trim()],
          ["user_full_name", `${firstName.trim()} ${lastName.trim()}`.trim()],
          ["user_role", role.trim()],
        ]);
      } else {
        setMessage(data.message || "Failed to update.");
      }
    } catch (err) {
      console.log("[PersonalInfo] Network/fetch error:", err);
      setMessage("Couldn't reach the server. Check your connection.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async () => {
    setMessage("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage("Please fill in all password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage("New password and confirmation do not match.");
      return;
    }

    setSaving(true);
    try {
      const body = new URLSearchParams();
      body.append("admin_id", userId);
      body.append("current_password", currentPassword);
      body.append("new_password", newPassword);

      const url = `${API_BASE_URL}/${UPDATE_PASSWORD_ENDPOINT}`;
      console.log("[PersonalInfo/Password] URL:", url);
      console.log(
        "[PersonalInfo/Password] Sending body (passwords omitted):",
        "current_password=***&new_password=***",
      );

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      });

      const rawText = await response.text();
      console.log("[PersonalInfo/Password] HTTP status:", response.status);
      console.log("[PersonalInfo/Password] Raw response:", rawText);

      if (!response.ok) {
        setMessage(`Server error ${response.status}.`);
        return;
      }

      let data: any;
      try {
        data = JSON.parse(rawText);
      } catch (parseErr) {
        console.log("[PersonalInfo/Password] JSON parse failed:", parseErr);
        setMessage("Server didn't return valid JSON. Check console.");
        return;
      }

      if (data.status === "success") {
        setMessage("Password updated.");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setMessage(data.message || "Failed to update password.");
      }
    } catch (err) {
      console.log("[PersonalInfo/Password] Network/fetch error:", err);
      setMessage("Couldn't reach the server. Check your connection.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = () => {
    if (activeTab === "personal") handleUpdatePersonal();
    else handleUpdatePassword();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          {/* <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color={PINK} />
          </TouchableOpacity> */}
          <Image
            source={require("../../../assets/images/asenso-logo-small.png")} // palitan ng path ng logo mo
            style={styles.headerLogo}
            resizeMode="contain"
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarCircle}>
              <View style={styles.avatarInner}>
                <Ionicons name="person" size={32} color="#fff" />
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Personal Information</Text>

            {/* Segmented tabs */}
            <View style={styles.tabsRow}>
              <TouchableOpacity
                style={[
                  styles.segmentButton,
                  activeTab === "personal" && styles.segmentButtonActive,
                ]}
                onPress={() => {
                  setActiveTab("personal");
                  setMessage("");
                }}
              >
                <Text
                  style={[
                    styles.segmentText,
                    activeTab === "personal" && styles.segmentTextActive,
                  ]}
                >
                  Personal
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.segmentButton,
                  styles.segmentButtonOutline,
                  activeTab === "password" && styles.segmentButtonActive,
                ]}
                onPress={() => {
                  setActiveTab("password");
                  setMessage("");
                }}
              >
                <Text
                  style={[
                    styles.segmentText,
                    styles.segmentTextOutline,
                    activeTab === "password" && styles.segmentTextActive,
                  ]}
                >
                  Password
                </Text>
              </TouchableOpacity>
            </View>

            {/* Form */}
            {activeTab === "personal" ? (
              <View style={styles.form}>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color="#9a9a9a"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Username"
                    placeholderTextColor="#9a9a9a"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    editable={!saving}
                  />
                </View>

                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color="#9a9a9a"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="First name"
                    placeholderTextColor="#9a9a9a"
                    value={firstName}
                    onChangeText={setFirstName}
                    editable={!saving}
                  />
                </View>

                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color="#9a9a9a"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Last name"
                    placeholderTextColor="#9a9a9a"
                    value={lastName}
                    onChangeText={setLastName}
                    editable={!saving}
                  />
                </View>

                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color="#9a9a9a"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Role"
                    placeholderTextColor="#9a9a9a"
                    value={role}
                    onChangeText={setRole}
                    editable={!saving}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.form}>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color="#9a9a9a"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Current password"
                    placeholderTextColor="#9a9a9a"
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry={!showCurrentPassword}
                    editable={!saving}
                  />
                  <TouchableOpacity
                    onPress={() => setShowCurrentPassword((prev) => !prev)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name={
                        showCurrentPassword ? "eye-off-outline" : "eye-outline"
                      }
                      size={18}
                      color="#9a9a9a"
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color="#9a9a9a"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="New password"
                    placeholderTextColor="#9a9a9a"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry={!showNewPassword}
                    editable={!saving}
                  />
                  <TouchableOpacity
                    onPress={() => setShowNewPassword((prev) => !prev)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name={showNewPassword ? "eye-off-outline" : "eye-outline"}
                      size={18}
                      color="#9a9a9a"
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color="#9a9a9a"
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Confirm new password"
                    placeholderTextColor="#9a9a9a"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showConfirmPassword}
                    editable={!saving}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPassword((prev) => !prev)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Ionicons
                      name={
                        showConfirmPassword ? "eye-off-outline" : "eye-outline"
                      }
                      size={18}
                      color="#9a9a9a"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {!!message && <Text style={styles.messageText}>{message}</Text>}

            <TouchableOpacity
              style={styles.updateButton}
              onPress={handleUpdate}
              activeOpacity={0.8}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.updateButtonText}>Update</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#fff",
    gap: 8,
  },
  backButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  headerLogo: {
    width: 170,
    height: 40,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 24,
  },
  avatarWrapper: {
    alignItems: "center",
    marginBottom: -40,
    zIndex: 2,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    borderColor: "#e5e5e5",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  avatarInner: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: PINK,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: ORANGE,
    marginBottom: 16,
  },
  tabsRow: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
    marginBottom: 20,
  },
  segmentButton: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: PINK,
  },
  segmentButtonOutline: {
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: PINK,
  },
  segmentButtonActive: {
    backgroundColor: PINK,
    borderColor: PINK,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
  },
  segmentTextOutline: {
    color: PINK,
  },
  segmentTextActive: {
    color: "#fff",
  },
  form: {
    width: "100%",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 24,
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 14,
    backgroundColor: "#fff",
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#333",
  },
  messageText: {
    color: PINK,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 12,
    textAlign: "center",
  },
  updateButton: {
    backgroundColor: TEAL,
    borderRadius: 24,
    height: 50,
    width: "70%",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },
  updateButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});
