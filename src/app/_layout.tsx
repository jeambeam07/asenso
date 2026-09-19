import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { AppThemeProvider, useAppTheme } from "@/contexts/theme-context";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";

// Ang navigation chrome (header/tab colors sa ilalim ng expo-router) ay
// sumusunod na ngayon sa in-app na Dark Mode toggle sa Settings, hindi na
// sa system color scheme lang. Naka-wrap ito ng AppThemeProvider sa ibaba
// para may access ang RootStack sa naka-save na preference.
function RootStack() {
  const { isDarkMode } = useAppTheme();

  return (
    <ThemeProvider value={isDarkMode ? DarkTheme : DefaultTheme}>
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
        <Stack.Screen name="other/privacy-policy" />
        <Stack.Screen name="other/terms-of-service" />
        <Stack.Screen name="other/help" />
        <Stack.Screen name="other/claim-list" />
        <Stack.Screen name="other/claim-detail" />
        <Stack.Screen name="other/scan" />
        <Stack.Screen name="other/personal-info" />
        <Stack.Screen name="other/records" />
        <Stack.Screen name="other/household-members" />
        <Stack.Screen name="other/update-event" />

        {/* <Stack.Screen name="other/register" />
          <Stack.Screen name="other/select-role" />
          <Stack.Screen name="other/verify-otp" /> */}
        {/* gestureEnabled: false on all post-login screens — passengers
              should never be able to swipe back into the auth flow */}
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <RootStack />
    </AppThemeProvider>
  );
}
