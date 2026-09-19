import { Ionicons } from "@expo/vector-icons"; // palitan ng ibang icon lib kung hindi Expo
import DateTimePicker from "@react-native-community/datetimepicker";
import { Href, useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Image,
    Platform,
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
// - Live hosting: use your domain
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
  const [startDate, setStartDate] = useState(""); // "YYYY-MM-DD" — ipapadala sa backend
  const [endDate, setEndDate] = useState(""); // "YYYY-MM-DD" — ipapadala sa backend
  const [startDateObj, setStartDateObj] = useState<Date | null>(null);
  const [endDateObj, setEndDateObj] = useState<Date | null>(null);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  // Kumukuha ng local date components (hindi UTC) para maiwasan ang
  // off-by-one-day bug na sanhi ng .toISOString() sa mga bansang UTC+
  const formatLocalDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Human-readable display, hal. "Oct 10, 2026"
  const formatDisplayDate = (date: Date) =>
    date.toLocaleDateString("en-PH", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  // Bagong recommended API (hindi na "onChange", na deprecated na):
  // onValueChange — tumatawag lang kapag may napiling date (event, date)
  // onDismiss — tumatawag kapag isinara/kinansela ang picker nang walang pinili
  const handleStartValueChange = (_event: unknown, selectedDate: Date) => {
    setStartDateObj(selectedDate);
    setStartDate(formatLocalDate(selectedDate));

    // Kung mas maaga ang bagong start date kaysa dating end date, i-reset
    if (endDateObj && selectedDate > endDateObj) {
      setEndDateObj(null);
      setEndDate("");
    }

    if (Platform.OS === "android") setShowStartPicker(false);
  };

  const handleStartDismiss = () => {
    setShowStartPicker(false);
  };

  const handleEndValueChange = (_event: unknown, selectedDate: Date) => {
    setEndDateObj(selectedDate);
    setEndDate(formatLocalDate(selectedDate));

    if (Platform.OS === "android") setShowEndPicker(false);
  };

  const handleEndDismiss = () => {
    setShowEndPicker(false);
  };

  // Tumatawag sa fetchEvents tuwing bumabalik/pumapasok sa screen na ito —
  // hindi lang isang beses pag-mount. Kaya awtomatikong nag-re-refresh
  // ang listahan pagbalik mula sa Create/Update Event.
  useFocusEffect(
    useCallback(() => {
      fetchEvents();
    }, []),
  );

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
      setErrorMsg("Please fill out event name, start date, and end date.");
      return;
    }

    if (startDateObj && endDateObj && endDateObj < startDateObj) {
      setErrorMsg("End date cannot be earlier than start date.");
      return;
    }

    setSaving(true);
    setErrorMsg("");

    try {
      const body = new URLSearchParams();
      body.append("event_name", eventName.trim());
      body.append("event_date", startDate.trim());
      body.append("end_date", endDate.trim());

      console.log("[CreateEvent] Sending body:", body.toString());
      console.log(
        "[CreateEvent] eventName:",
        eventName,
        "startDate:",
        startDate,
        "endDate:",
        endDate,
      );

      const response = await fetch(`${API_BASE_URL}/createEvent.php`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: body.toString(),
      });

      const rawText = await response.text();
      console.log("[CreateEvent] HTTP status:", response.status);
      console.log("[CreateEvent] Raw response:", rawText);

      const data = JSON.parse(rawText);

      if (data.status === "success") {
        setEventName("");
        setStartDate("");
        setEndDate("");
        setStartDateObj(null);
        setEndDateObj(null);
        setShowCreateForm(false);
        fetchEvents();
      } else {
        setErrorMsg(data.message || "Failed to create event.");
      }
    } catch (err) {
      console.log("[CreateEvent] Error:", err);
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
    { key: "events", label: "Events", icon: "ticket-outline", active: true },
    { key: "scan", label: "Scan", icon: "qr-code-outline", active: false },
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

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top header */}
      <View style={styles.header}>
        <Image
          source={require("../../../assets/images/asenso-logo-small.png")} // palitan ng path ng logo mo
          style={styles.headerLogo}
          resizeMode="contain"
        />
        <TouchableOpacity style={styles.profileButton}>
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
            <TouchableOpacity
              style={styles.formInput}
              onPress={() => setShowStartPicker(true)}
              disabled={saving}
              activeOpacity={0.7}
            >
              <Text
                style={
                  startDateObj
                    ? styles.dateInputTextFilled
                    : styles.dateInputTextPlaceholder
                }
              >
                {startDateObj
                  ? formatDisplayDate(startDateObj)
                  : "Select start date"}
              </Text>
              <Ionicons name="calendar-outline" size={18} color="#999" />
            </TouchableOpacity>
            {showStartPicker && (
              <DateTimePicker
                value={startDateObj || new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "inline" : "default"}
                minimumDate={new Date()}
                onValueChange={handleStartValueChange}
                onDismiss={handleStartDismiss}
              />
            )}

            <Text style={styles.formLabel}>End Date</Text>
            <TouchableOpacity
              style={styles.formInput}
              onPress={() => setShowEndPicker(true)}
              disabled={saving}
              activeOpacity={0.7}
            >
              <Text
                style={
                  endDateObj
                    ? styles.dateInputTextFilled
                    : styles.dateInputTextPlaceholder
                }
              >
                {endDateObj ? formatDisplayDate(endDateObj) : "Select end date"}
              </Text>
              <Ionicons name="calendar-outline" size={18} color="#999" />
            </TouchableOpacity>
            {showEndPicker && (
              <DateTimePicker
                value={endDateObj || startDateObj || new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "inline" : "default"}
                minimumDate={startDateObj || new Date()}
                onValueChange={handleEndValueChange}
                onDismiss={handleEndDismiss}
              />
            )}

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleCreateEvent}
              disabled={saving}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>Save Event</Text>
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
            <ActivityIndicator color={PINK} style={{ marginTop: 40 }} />
          ) : events.length === 0 ? (
            <Text style={styles.emptyText}>No events yet.</Text>
          ) : (
            events.map((event) => (
              <View key={event.event_id} style={styles.eventCard}>
                <View style={styles.eventRow}>
                  <Text style={styles.eventLabel}>Event Name : </Text>
                  <Text style={styles.eventName}>{event.event_name}</Text>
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
                      `/other/scan?eventId=${event.event_id}&eventName=${encodeURIComponent(event.event_name)}` as Href,
                    )
                  }
                >
                  <Text style={styles.qrButtonText}>Start Reading QR</Text>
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
                    <Text style={styles.claimButtonText}>Claim List</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.updateButton}
                    onPress={() =>
                      router.push(
                        `/other/update-event?eventId=${event.event_id}&eventName=${encodeURIComponent(event.event_name)}&eventDate=${event.event_date}&endDate=${event.end_date}&status=${encodeURIComponent(event.status || "")}` as Href,
                      )
                    }
                  >
                    <Text style={styles.updateButtonText}>Update Event</Text>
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
              style={[styles.tabLabel, tab.active && styles.tabLabelActive]}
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: "#333",
  },
  dateInputTextFilled: {
    fontSize: 15,
    color: "#333",
  },
  dateInputTextPlaceholder: {
    fontSize: 15,
    color: "#aaa",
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
