import { useAppTheme } from "@/contexts/theme-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
// TODO: i-install muna sa terminal: npx expo install expo-notifications
// Pagkatapos ma-install, i-uncomment ang linyang ito at burahin/i-comment
// ang "Notifications" stub sa ibaba (const Notifications = { ... }).
// import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from "react-native";

// Pansamantalang stub para hindi mag-error ang TypeScript habang hindi pa
// naka-install ang expo-notifications. Palaging "denied" ang isasagot nito,
// kaya hindi pa talaga gagana ang Push Notifications toggle hanggang
// ma-install mo ang tunay na library at i-uncomment ang import sa itaas.
const Notifications = {
  getPermissionsAsync: async () => ({ status: "undetermined" as const }),
  requestPermissionsAsync: async () => ({ status: "denied" as const }),
  getExpoPushTokenAsync: async () => ({ data: "" }),
};

type ToggleRow = {
  id: string;
  label: string;
  description: string;
};

const TOGGLES: ToggleRow[] = [
  {
    id: "notifications",
    label: "Push Notifications",
    description: "Get updates about your registration, claims, and schedules",
  },
  {
    id: "sms",
    label: "SMS Alerts",
    description: "Receive order confirmations via SMS",
  },
  {
    id: "location",
    label: "Location Services",
    description: "Allow app to access your location for tracking",
  },
  {
    id: "darkMode",
    label: "Dark Mode",
    description: "Switch to a darker color theme",
  },
];

type LinkRow = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const LINKS: LinkRow[] = [
  { id: "password", label: "Change Password", icon: "lock-closed-outline" },
  { id: "profile", label: "Profile", icon: "person-outline" },
  { id: "privacy", label: "Privacy Policy", icon: "document-text-outline" },
  { id: "terms", label: "Terms of Service", icon: "document-outline" },
];

// Saan pupunta ang bawat link row sa Account section.
const LINK_ROUTES: Record<string, string> = {
  password: "/other/personal-info",
  profile: "/other/profile",
  privacy: "/other/privacy-policy",
  terms: "/other/terms-of-service",
};

export default function Settings() {
  const router = useRouter();
  const { isDarkMode, colors, setDarkMode } = useAppTheme();
  const styles = getStyles(colors);

  // "sms" lang ang purely UI-only pa; walang totoong SMS gateway na naka-wire
  // dito, kaya nananatili itong local preference lang.
  const [toggleValues, setToggleValues] = useState<Record<string, boolean>>({
    notifications: false,
    sms: true,
    location: false,
  });

  // Sinisync ang toggle state sa TOTOONG permission status ng device
  // (hindi lang basta naka-save na preference) tuwing bubukas ang screen.
  useEffect(() => {
    (async () => {
      try {
        const locPerm = await Location.getForegroundPermissionsAsync();
        const notifPerm = await Notifications.getPermissionsAsync();
        setToggleValues((prev) => ({
          ...prev,
          location: locPerm.status === "granted",
          notifications: notifPerm.status === "granted",
        }));
      } catch (err) {
        console.log("[Settings] Failed to read permission status:", err);
      }
    })();
  }, []);

  const toggle = (id: string) => {
    setToggleValues((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Hihilingin ang totoong OS-level location permission. Kapag tinanggihan,
  // manatiling naka-off ang switch at ipapaalam sa user na kailangan niyang
  // puntahan ang device Settings.
  const handleLocationToggle = async () => {
    const turningOn = !toggleValues.location;

    if (turningOn) {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        setToggleValues((prev) => ({ ...prev, location: true }));
      } else {
        setToggleValues((prev) => ({ ...prev, location: false }));
        Alert.alert(
          "Location Permission Needed",
          "Please enable location access for this app in your device Settings to use tracking.",
        );
      }
    } else {
      // Hindi maaaring i-revoke ng app mismo ang OS-level permission —
      // ito lang ay nagsasabi sa app na huwag munang gamitin ang location.
      setToggleValues((prev) => ({ ...prev, location: false }));
      Alert.alert(
        "Location Turned Off",
        "The app will stop using your location. To fully revoke access, disable it for this app in your device Settings.",
      );
    }
  };

  // Hihilingin ang totoong OS-level notification permission at kukunin ang
  // Expo push token (kakailanganin ito ipadala sa backend para talagang
  // makapag-send ng push notifications papunta rito — wala pang backend
  // wiring dito). Hindi pa talaga gagana ito hanggang ma-install ang
  // expo-notifications at ma-uncomment ang import sa itaas.
  const handleNotificationsToggle = async () => {
    const turningOn = !toggleValues.notifications;

    if (turningOn) {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status === "granted") {
        setToggleValues((prev) => ({ ...prev, notifications: true }));
        try {
          const tokenData = await Notifications.getExpoPushTokenAsync();
          console.log("[Settings] Expo push token:", tokenData.data);
          // TODO: ipadala ang tokenData.data sa backend, i-link sa
          // household/user record para dito ma-target ang mga push
          // notifications (registration status, claim schedule, atbp.)
        } catch (err) {
          console.log("[Settings] Failed to get push token:", err);
        }
      } else {
        setToggleValues((prev) => ({ ...prev, notifications: false }));
        Alert.alert(
          "Notifications Permission Needed",
          "Please enable notifications for this app in your device Settings to receive updates.",
        );
      }
    } else {
      setToggleValues((prev) => ({ ...prev, notifications: false }));
      Alert.alert(
        "Notifications Turned Off",
        "You won't receive push updates from the app. To fully disable them, turn notifications off for this app in your device Settings.",
      );
    }
  };

  const getToggleValue = (id: string) => {
    if (id === "darkMode") return isDarkMode;
    return toggleValues[id];
  };

  const handleToggleChange = (id: string) => {
    if (id === "darkMode") {
      setDarkMode(!isDarkMode);
    } else if (id === "location") {
      handleLocationToggle();
    } else if (id === "notifications") {
      handleNotificationsToggle();
    } else {
      toggle(id);
    }
  };

  // Ito ang aktwal na nag-cclear ng session data at nag-nanavigate
  // papunta sa login — tinatawag lang pagkatapos ma-confirm ng user.
  const performLogout = async () => {
    console.log("[Settings] Logging out — clearing stored user data...");
    try {
      await AsyncStorage.multiRemove([
        "user_id",
        "username",
        "user_firstname",
        "user_lastname",
        "user_full_name",
        "user_role",
        "auth_token",
      ]);

      const checkAfter = await AsyncStorage.getItem("user_id");
      console.log("[Settings] user_id after logout (dapat null):", checkAfter);
    } catch (err) {
      console.log("[Settings] Logout cleanup error:", err);
    } finally {
      router.replace("/other/login");
    }
  };

  // Nagpapakita muna ng confirmation dialog bago talaga mag-logout
  const handleLogoutPress = () => {
    Alert.alert(
      "Log Out",
      "Are you sure you want to log out?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: performLogout,
        },
      ],
      { cancelable: true },
    );
  };

  const handleLinkPress = (id: string) => {
    const route = LINK_ROUTES[id];
    if (route) {
      router.push(route as any);
    } else {
      console.log(id);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={{ width: 26 }} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.card}>
          {TOGGLES.map((row, index) => (
            <View
              key={row.id}
              style={[
                styles.toggleRow,
                index === TOGGLES.length - 1 && {
                  borderBottomWidth: 0,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleLabel}>{row.label}</Text>
                <Text style={styles.toggleDescription}>{row.description}</Text>
              </View>
              <Switch
                value={getToggleValue(row.id)}
                onValueChange={() => handleToggleChange(row.id)}
                trackColor={{
                  false: "#D9D9EF",
                  true: "#d0177b",
                }}
                thumbColor="#FFFFFF"
              />
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          {LINKS.map((row, index) => (
            <Pressable
              key={row.id}
              style={[
                styles.linkRow,
                index === LINKS.length - 1 && {
                  borderBottomWidth: 0,
                },
              ]}
              onPress={() => handleLinkPress(row.id)}
            >
              <Ionicons
                name={row.icon}
                size={20}
                color={colors.accent}
                style={{ marginRight: 12 }}
              />
              <Text style={styles.linkLabel}>{row.label}</Text>
              <Ionicons name="chevron-forward" size={18} color="#9A9AC7" />
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.logoutButton} onPress={handleLogoutPress}>
          <Text style={styles.logoutButtonText}>Log Out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

// Function-based styles (hindi static StyleSheet.create) para makapag-react
// sa kasalukuyang theme colors mula sa useAppTheme().
function getStyles(colors: ReturnType<typeof useAppTheme>["colors"]) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },

    header: {
      backgroundColor: colors.headerBg,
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
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "700",
      marginBottom: 10,
      marginTop: 10,
    },

    card: {
      backgroundColor: colors.card,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      marginBottom: 10,
    },

    toggleRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },

    toggleLabel: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "700",
    },

    toggleDescription: {
      color: colors.textSecondary,
      fontSize: 11,
      marginTop: 2,
    },

    linkRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },

    linkLabel: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "600",
    },

    logoutButton: {
      borderRadius: 25,
      paddingVertical: 14,
      alignItems: "center",
      borderWidth: 1.5,
      borderColor: "#C0392B",
      marginTop: 20,
    },

    logoutButtonText: {
      color: "#C0392B",
      fontSize: 15,
      fontWeight: "700",
    },
  });
}
