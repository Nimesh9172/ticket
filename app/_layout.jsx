import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
  useFonts,
} from "@expo-google-fonts/montserrat";
import {
  AnimatedSplash,
  BootSplashStatic,
} from "@/components/AnimatedSplash";
import { LoginScreen } from "@/components/LoginScreen";
import { promptFingerprint, subscribeLogout } from "@/constants/auth";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
  });

  const [phase, setPhase] = useState("splash");

  const handleSplashFinish = useCallback(() => setPhase("biometric"), []);

  useEffect(() => subscribeLogout(() => setPhase("login")), []);

  useEffect(() => {
    if (phase !== "biometric") return;
    let cancelled = false;
    promptFingerprint().then((ok) => {
      if (!cancelled) setPhase(ok ? "app" : "login");
    });
    return () => {
      cancelled = true;
    };
  }, [phase]);

  useEffect(() => {
    if (!fontsLoaded) return;

    let cancelled = false;
    const hideNative = () => {
      if (!cancelled) SplashScreen.hideAsync().catch(() => {});
    };

    // Let the JS splash (same frame as native) paint, then drop the native layer for the zoom-out.
    requestAnimationFrame(hideNative);
    const t = setTimeout(hideNative, 48);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [fontsLoaded]);

  if (phase === "splash") {
    return fontsLoaded ? (
      <AnimatedSplash
        fontsLoaded={fontsLoaded}
        onZoomOutComplete={handleSplashFinish}
      />
    ) : (
      <BootSplashStatic />
    );
  }

  if (phase === "biometric") {
    return <View style={{ flex: 1, backgroundColor: "#E7F6FB" }} />;
  }

  if (phase === "login") {
    return <LoginScreen onSuccess={() => setPhase("app")} />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
