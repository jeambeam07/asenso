import { useAppTheme } from "@/contexts/theme-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

type Section = {
  title: string;
  body: string;
};

const LAST_UPDATED = "September 2026";

const SECTIONS: Section[] = [
  {
    title: "1. Acceptance of Terms",
    body: 'By creating an account and registering your household on Asenso San Joseño ("the App"), you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, please refrain from using the App.',
  },
  {
    title: "2. Eligibility and Registration",
    body: "The App is intended for residents who are eligible to register their household for local government assistance and relief programs. You must provide truthful and accurate information about yourself and your household members during registration, including but not limited to names, relationships, contact details, and address. Providing false or misleading information may result in denial or revocation of assistance and removal from the program.",
  },
  {
    title: "3. Household Records and Updates",
    body: "As the household head or authorized registrant, you are responsible for keeping your household record up to date, including adding or removing household members as your household composition changes. Undeclared or inaccurate household information may affect your eligibility for certain forms of assistance.",
  },
  {
    title: "4. QR ID and Claiming of Assistance",
    body: "Upon successful registration, your household will be issued a unique QR ID. This QR ID is personal to your household and must not be shared, duplicated, transferred, or used by anyone outside your registered household members. You are responsible for safeguarding your QR ID. Any claim made using your QR ID is presumed to have been made by or with the authorization of your household. Lost or compromised QR IDs should be reported immediately to your barangay office for reissuance.",
  },
  {
    title: "5. One Claim Per Distribution Cycle",
    body: "Unless otherwise stated by the local government unit, each registered household is entitled to claim assistance only once per distribution cycle. Attempting to claim more than the allowed amount, using duplicate registrations, or misrepresenting household composition to receive additional assistance is strictly prohibited and may result in disqualification from current and future programs.",
  },
  {
    title: "6. Prohibited Conduct",
    body: "You agree not to: register fictitious or duplicate households; falsify household member information; misuse, forge, or tamper with your QR ID; or use the App for any purpose other than legitimate registration and claiming of local government assistance.",
  },
  {
    title: "7. Suspension and Termination",
    body: "The local government unit administering Asenso San Joseño reserves the right to suspend or terminate a household's registration, and to withhold or reclaim assistance, if fraudulent activity, misrepresentation, or violation of these Terms is discovered.",
  },
  {
    title: "8. Availability of Assistance Programs",
    body: "Assistance programs made available through the App are subject to local government budget, policy, and program cycles, and may be modified, paused, or discontinued at any time. Registration on the App does not guarantee entitlement to any specific benefit.",
  },
  {
    title: "9. Limitation of Liability",
    body: "While we take reasonable steps to keep the App accurate and available, we do not guarantee uninterrupted access and are not liable for delays or issues arising from circumstances beyond our control, such as network outages or system maintenance.",
  },
  {
    title: "10. Changes to These Terms",
    body: "These Terms of Service may be revised from time to time to reflect changes in program policies or operational requirements. Continued use of the App after such changes constitutes your acceptance of the updated Terms.",
  },
  {
    title: "11. Contact Us",
    body: "For questions about these Terms, your household registration, or your QR ID, please visit your barangay office or the local social welfare office administering Asenso San Joseño.",
  },
];

export default function TermsOfService() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const styles = getStyles(colors);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={26} color="#FFFFFF" />
          </Pressable>
          <Text style={styles.headerTitle}>Terms of Service</Text>
          <View style={{ width: 26 }} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.appName}>Asenso San Joseño</Text>
        <Text style={styles.lastUpdated}>Last updated: {LAST_UPDATED}</Text>

        {SECTIONS.map((section) => (
          <View key={section.title} style={styles.card}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionBody}>{section.body}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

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

    appName: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: "700",
      marginBottom: 2,
    },

    lastUpdated: {
      color: colors.textSecondary,
      fontSize: 12,
      marginBottom: 16,
    },

    card: {
      backgroundColor: colors.card,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 16,
      marginBottom: 12,
    },

    sectionTitle: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: "700",
      marginBottom: 6,
    },

    sectionBody: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
    },
  });
}
