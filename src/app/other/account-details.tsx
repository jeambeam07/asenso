import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

export default function AccountDetails() {
    const router = useRouter();
    const [editing, setEditing] = useState(false);

    const [name, setName] = useState("Juan Dela Cruz");
    const [email, setEmail] = useState("juan.delacruz@email.com");
    const [phone, setPhone] = useState("0917 123 4567");
    const [address, setAddress] = useState(
        "Sto Domingo, Angeles City, Pampanga",
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Pressable onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                    </Pressable>
                    <Text style={styles.headerTitle}>Account Details</Text>
                    <Pressable onPress={() => setEditing(!editing)}>
                        <Ionicons
                            name={editing ? "checkmark" : "create-outline"}
                            size={24}
                            color="#FFFFFF"
                        />
                    </Pressable>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.avatarWrapper}>
                    <View style={styles.avatarCircle}>
                        <Ionicons name="person" size={54} color="#FFFFFF" />
                    </View>
                </View>

                <Field
                    label="Full Name"
                    value={name}
                    editable={editing}
                    onChangeText={setName}
                />
                <Field
                    label="Email Address"
                    value={email}
                    editable={editing}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                />
                <Field
                    label="Phone Number"
                    value={phone}
                    editable={editing}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                />
                <Field
                    label="Address"
                    value={address}
                    editable={editing}
                    onChangeText={setAddress}
                    multiline
                />

                {editing && (
                    <Pressable
                        style={styles.saveButton}
                        onPress={() => {
                            console.log("Saved account details", {
                                name,
                                email,
                                phone,
                                address,
                            });
                            setEditing(false);
                        }}
                    >
                        <Text style={styles.saveButtonText}>
                            Save Changes
                        </Text>
                    </Pressable>
                )}
            </ScrollView>
        </View>
    );
}

type FieldProps = {
    label: string;
    value: string;
    editable: boolean;
    onChangeText: (text: string) => void;
    keyboardType?: "default" | "email-address" | "phone-pad";
    multiline?: boolean;
};

function Field({
    label,
    value,
    editable,
    onChangeText,
    keyboardType = "default",
    multiline,
}: FieldProps) {
    return (
        <View style={styles.fieldWrapper}>
            <Text style={styles.fieldLabel}>{label}</Text>
            <TextInput
                style={[
                    styles.fieldInput,
                    !editable && styles.fieldInputDisabled,
                    multiline && styles.fieldInputMultiline,
                ]}
                value={value}
                onChangeText={onChangeText}
                editable={editable}
                keyboardType={keyboardType}
                multiline={multiline}
            />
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
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 60,
    },

    avatarWrapper: {
        alignItems: "center",
        marginBottom: 24,
    },

    avatarCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: "#2E9BF0",
        justifyContent: "center",
        alignItems: "center",
    },

    fieldWrapper: {
        marginBottom: 18,
    },

    fieldLabel: {
        color: "#2E2F86",
        fontSize: 13,
        fontWeight: "700",
        marginBottom: 6,
    },

    fieldInput: {
        backgroundColor: "#FFFFFF",
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E4E4F7",
        paddingHorizontal: 14,
        height: 48,
        fontSize: 14,
        color: "#1A1A2E",
    },

    fieldInputDisabled: {
        backgroundColor: "#EFEFF7",
        color: "#5C5D8A",
    },

    fieldInputMultiline: {
        height: 70,
        paddingTop: 12,
        textAlignVertical: "top",
    },

    saveButton: {
        backgroundColor: "#2E2F86",
        borderRadius: 25,
        paddingVertical: 14,
        alignItems: "center",
        marginTop: 10,
    },

    saveButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
});
