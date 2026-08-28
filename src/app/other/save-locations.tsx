import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

type SavedLocation = {
    id: string;
    label: string;
    address: string;
    icon: keyof typeof Ionicons.glyphMap;
};

const INITIAL_LOCATIONS: SavedLocation[] = [
    {
        id: "1",
        label: "Home",
        address: "Sto Domingo, Angeles City, Pampanga",
        icon: "home-outline",
    },
    {
        id: "2",
        label: "Work",
        address: "MacArthur Highway, Mabalacat, Pampanga",
        icon: "business-outline",
    },
];

export default function SaveLocations() {
    const router = useRouter();
    const [locations, setLocations] =
        useState<SavedLocation[]>(INITIAL_LOCATIONS);

    const removeLocation = (id: string) => {
        setLocations((prev) => prev.filter((loc) => loc.id !== id));
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Pressable onPress={() => router.back()}>
                        <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
                    </Pressable>
                    <Text style={styles.headerTitle}>Save Locations</Text>
                    <Pressable
                        onPress={() => console.log("Add new location")}
                    >
                        <Ionicons name="add" size={26} color="#FFFFFF" />
                    </Pressable>
                </View>
            </View>

            <FlatList
                data={locations}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        No saved locations yet.
                    </Text>
                }
                renderItem={({ item }) => (
                    <View style={styles.locationCard}>
                        <View style={styles.locationIconCircle}>
                            <Ionicons
                                name={item.icon}
                                size={20}
                                color="#4A4C9E"
                            />
                        </View>

                        <View style={{ flex: 1 }}>
                            <Text style={styles.locationLabel}>
                                {item.label}
                            </Text>
                            <Text style={styles.locationAddress}>
                                {item.address}
                            </Text>
                        </View>

                        <Pressable onPress={() => removeLocation(item.id)}>
                            <Ionicons
                                name="trash-outline"
                                size={20}
                                color="#C0392B"
                            />
                        </Pressable>
                    </View>
                )}
            />

            <Pressable
                style={styles.addButton}
                onPress={() => console.log("Add new location")}
            >
                <Ionicons name="add" size={20} color="#FFFFFF" />
                <Text style={styles.addButtonText}>Add New Location</Text>
            </Pressable>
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

    listContent: {
        padding: 20,
        paddingBottom: 100,
    },

    emptyText: {
        textAlign: "center",
        color: "#5C5D8A",
        marginTop: 40,
    },

    locationCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E4E4F7",
    },

    locationIconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#E4E4F7",
        justifyContent: "center",
        alignItems: "center",
        marginRight: 14,
    },

    locationLabel: {
        color: "#1A1A2E",
        fontSize: 15,
        fontWeight: "700",
    },

    locationAddress: {
        color: "#5C5D8A",
        fontSize: 12,
        marginTop: 2,
    },

    addButton: {
        position: "absolute",
        bottom: 24,
        left: 20,
        right: 20,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#2E2F86",
        borderRadius: 25,
        paddingVertical: 14,
    },

    addButtonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
        marginLeft: 8,
    },
});
