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
    title: "1. Introduction",
    body: 'Asenso San Joseño ("the App", "we", "us") is committed to protecting the privacy of every resident, household head, and household member who registers for and avails of local government assistance and relief programs through this platform. This Privacy Policy explains what information we collect, how we use it, and the choices you have regarding your data.',
  },
  {
    title: "2. Information We Collect",
    body: "When you register or update your household record, we collect: (a) personal information such as your full name, birth date, sex, civil status, contact number, and address; (b) household information, including the number and names of household members, their relationship to the household head, and eligibility details for assistance programs; (c) your unique QR ID, generated at registration, which is used to identify your household and household members when claiming relief goods, cash aid, or other benefits; and (d) records of claims made, including date, time, location, and the specific assistance released.",
  },
  {
    title: "3. How We Use Your Information",
    body: "Your information is used to: verify your identity and household composition before releasing any assistance; prevent duplicate or fraudulent claims by cross-checking household and member records; generate and validate your QR ID at distribution or claiming points; maintain accurate records for local government reporting and auditing; and send you updates about your registration status, upcoming distribution schedules, or claim history.",
  },
  {
    title: "4. QR ID and Claiming Records",
    body: "Your QR ID is linked directly to your household profile and is required each time a claim is made on behalf of your household. Every scan of your QR ID during a claim is logged together with the identity of the household member who presented it, the item or benefit released, and the date and time of the transaction. This is done solely to ensure that assistance reaches the intended household and is not claimed more than once per distribution cycle.",
  },
  {
    title: "5. Who Can Access Your Data",
    body: "Access to household and member records is limited to authorized personnel of the local government unit and its partner barangay officials who are directly involved in registration, verification, and distribution of assistance. We do not sell, rent, or share your personal or household information with private third parties for marketing or commercial purposes.",
  },
  {
    title: "6. Data Retention",
    body: "Household registration and claim records are retained for as long as necessary to administer assistance programs and to comply with local government auditing and reporting requirements. Records may be archived after a program cycle ends but are not permanently deleted while they remain relevant to program accountability.",
  },
  {
    title: "7. Data Security",
    body: "We apply reasonable administrative and technical safeguards to protect your information from unauthorized access, alteration, or disclosure, including access controls for personnel and secure storage of registration and claiming records.",
  },
  {
    title: "8. Your Rights",
    body: "As a registered resident, you have the right to: request access to your household's stored information; request correction of inaccurate or outdated details (such as household member changes, address updates, or contact information); and inquire about how your data has been used in relation to assistance programs. You may exercise these rights by visiting your barangay office or the designated local government office handling Asenso San Joseño registrations.",
  },
  {
    title: "9. Changes to This Policy",
    body: "This Privacy Policy may be updated from time to time to reflect changes in our registration and distribution processes or applicable regulations. Continued use of the App after any update constitutes acceptance of the revised policy.",
  },
  {
    title: "10. Contact Us",
    body: "If you have questions or concerns about this Privacy Policy or how your household's information is handled, please reach out to your barangay office or the local social welfare office administering Asenso San Joseño.",
  },
];

export default function PrivacyPolicy() {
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
          <Text style={styles.headerTitle}>Privacy Policy</Text>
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
