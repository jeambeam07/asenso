import { Ionicons } from "@expo/vector-icons"; // palitan ng ibang icon lib kung hindi Expo
import DateTimePicker from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    ActivityIndicator,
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
// TODO: palitan ng tamang filename ng PHP mo kapag meron ka nang endpoint para dito
const UPDATE_ENDPOINT = "editEvent.php";

const PINK = "#d0177b";

// Kumukuha ng local date components (hindi UTC) para maiwasan ang
// off-by-one-day bug na sanhi ng .toISOString()
const formatLocalDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (date: Date) =>
  date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

// Sinusubukang i-parse ang "YYYY-MM-DD" (o katulad) papunta sa Date object
const parseDateString = (value?: string): Date | null => {
  if (!value) return null;
  const parts = value.split(/[-T ]/);
  if (parts.length < 3) return null;
  const [year, month, day] = parts.map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
};

export default function UpdateEvent() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    eventId: string;
    eventName?: string;
    eventDate?: string;
    endDate?: string;
    status?: string;
  }>();

  const [eventName, setEventName] = useState(params.eventName || "");
  const [startDateObj, setStartDateObj] = useState<Date | null>(
    parseDateString(params.eventDate),
  );
  const [endDateObj, setEndDateObj] = useState<Date | null>(
    parseDateString(params.endDate),
  );
  const [status, setStatus] = useState<"ACTIVE" | "ARCHIVED">(
    params.status?.toUpperCase() === "ARCHIVED" ? "ARCHIVED" : "ACTIVE",
  );

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleStartValueChange = (_event: unknown, selectedDate: Date) => {
    setStartDateObj(selectedDate);
    if (endDateObj && selectedDate > endDateObj) {
      setEndDateObj(null);
    }
    if (Platform.OS === "android") setShowStartPicker(false);
  };

  const handleStartDismiss = () => setShowStartPicker(false);

  const handleEndValueChange = (_event: unknown, selectedDate: Date) => {
    setEndDateObj(selectedDate);
    if (Platform.OS === "android") setShowEndPicker(false);
  };

  const handleEndDismiss = () => setShowEndPicker(false);

  const handleUpdate = async () => {
    if (!eventName.trim() || !startDateObj || !endDateObj) {
      setErrorMsg("Please fill out event name, start date, and end date.");
      return;
    }

    if (endDateObj < startDateObj) {
      setErrorMsg("End date cannot be earlier than start date.");
      return;
    }

    setSaving(true);
    setErrorMsg("");

    try {
      const body = new URLSearchParams();
      body.append("event_id", String(params.eventId));
      body.append("event_title", eventName.trim());
      body.append("start_date", formatLocalDate(startDateObj));
      body.append("end_date", formatLocalDate(endDateObj));
      body.append("status", status); // "ACTIVE" o "ARCHIVED"

      const response = await fetch(`${API_BASE_URL}/${UPDATE_ENDPOINT}`, {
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

      if (data.status === "success") {
        router.back();
      } else {
        setErrorMsg(data.message || "Failed to update event.");
      }
    } catch (err) {
      setErrorMsg("Couldn't reach the server. Check your connection.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Update Event</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formCard}>
            <Text style={styles.formLabel}>Event Name</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Event 3"
              placeholderTextColor="#aaa"
              value={eventName}
              onChangeText={setEventName}
              editable={!saving}
            />

            <Text style={styles.formLabel}>Start Date</Text>
            <TouchableOpacity
              style={styles.dateInput}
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
                onValueChange={handleStartValueChange}
                onDismiss={handleStartDismiss}
              />
            )}

            <Text style={styles.formLabel}>End Date</Text>
            <TouchableOpacity
              style={styles.dateInput}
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
                minimumDate={startDateObj || undefined}
                onValueChange={handleEndValueChange}
                onDismiss={handleEndDismiss}
              />
            )}

            <Text style={styles.formLabel}>Status</Text>
            <View style={styles.statusToggleRow}>
              <TouchableOpacity
                style={[
                  styles.statusOption,
                  status === "ACTIVE" && styles.statusOptionActive,
                ]}
                onPress={() => setStatus("ACTIVE")}
                disabled={saving}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    status === "ACTIVE" && styles.statusOptionTextActive,
                  ]}
                >
                  Active
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.statusOption,
                  status === "ARCHIVED" && styles.statusOptionInactive,
                ]}
                onPress={() => setStatus("ARCHIVED")}
                disabled={saving}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    status === "ARCHIVED" && styles.statusOptionTextActive,
                  ]}
                >
                  Archived
                </Text>
              </TouchableOpacity>
            </View>

            {!!errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleUpdate}
              disabled={saving}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>Save Changes</Text>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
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
  textInput: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 48,
    fontSize: 15,
    color: "#333",
  },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 48,
  },
  dateInputTextFilled: {
    fontSize: 15,
    color: "#333",
  },
  dateInputTextPlaceholder: {
    fontSize: 15,
    color: "#aaa",
  },
  errorText: {
    color: "#C0392B",
    fontSize: 13,
    fontWeight: "600",
    marginTop: 12,
  },
  statusToggleRow: {
    flexDirection: "row",
    gap: 12,
  },
  statusOption: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  statusOptionActive: {
    backgroundColor: "#1E8E5A",
    borderColor: "#1E8E5A",
  },
  statusOptionInactive: {
    backgroundColor: "#999",
    borderColor: "#999",
  },
  statusOptionText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#777",
  },
  statusOptionTextActive: {
    color: "#fff",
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
});
