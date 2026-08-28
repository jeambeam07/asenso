import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { useColorScheme } from "react-native";

export default function RootLayout() {
    const colorScheme = useColorScheme();
    return (
        <ThemeProvider
            value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
            <AnimatedSplashOverlay />
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="other/welcome" />
                <Stack.Screen name="other/login" />
                <Stack.Screen name="other/dashboard" />
                <Stack.Screen name="other/map-route" />
                <Stack.Screen name="other/profile" />
                <Stack.Screen name="other/account-details" />
                <Stack.Screen name="other/my-rides" />
                <Stack.Screen name="other/my-points" />
                <Stack.Screen name="other/save-locations" />
                <Stack.Screen name="other/reviews" />
                <Stack.Screen name="other/settings" />
                <Stack.Screen name="other/help" />
                <Stack.Screen name="other/claim-list" />
                <Stack.Screen name="other/claim-detail" />
                <Stack.Screen name="other/scan" />
                <Stack.Screen name="other/personal-info" />
                <Stack.Screen name="other/records" />
                <Stack.Screen name="other/household-members" />

                {/* <Stack.Screen name="other/register" />
          <Stack.Screen name="other/select-role" />
          <Stack.Screen name="other/verify-otp" /> */}
                {/* gestureEnabled: false on all post-login screens — passengers
              should never be able to swipe back into the auth flow */}
            </Stack>
        </ThemeProvider>
    );
}
