import { DEFAULT_MPIN, promptFingerprint } from "@/constants/auth";
import { BOOKING } from "@/constants/ticket";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useRef, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PIN_LENGTH = 6;

export function LoginScreen({ onSuccess }) {
  const inputRef = useRef(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const submit = (nextPin = pin) => {
    if (nextPin.length < PIN_LENGTH) {
      setError("Enter mPIN");
      return;
    }
    if (nextPin !== DEFAULT_MPIN) {
      setError("Incorrect mPIN");
      setPin("");
      return;
    }
    setError("");
    onSuccess();
  };

  const onChangePin = (text) => {
    const next = text.replace(/\D/g, "").slice(0, PIN_LENGTH);
    setPin(next);
    setError("");
    if (next.length === PIN_LENGTH) submit(next);
  };

  return (
    <LinearGradient colors={["#D7F1FA", "#F3FBFE", "#FFFFFF"]} style={styles.fill}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.fill}>
        <View style={styles.body}>
          <RailOneWordmark />

          <Text style={styles.title}>Login using mPIN</Text>
          <Text style={styles.welcome}>
            Welcome {BOOKING.passengerName}!
          </Text>
          <Text style={styles.hint}>Enter mPIN below</Text>

          <Pressable onPress={() => inputRef.current?.focus()} style={styles.pinRow}>
            {Array.from({ length: PIN_LENGTH }, (_, index) => (
              <View key={index} style={styles.pinBox}>
                {pin[index] ? <View style={styles.pinDot} /> : null}
              </View>
            ))}
          </Pressable>
          <TextInput
            autoFocus
            caretHidden
            keyboardType="number-pad"
            maxLength={PIN_LENGTH}
            onChangeText={onChangePin}
            ref={inputRef}
            style={styles.hiddenInput}
            value={pin}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.linkRow}>
            <Text style={styles.link}>Forgot Password?</Text>
            <Text style={styles.link}>Reset mPIN?</Text>
          </View>

          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>Or login using biometric</Text>
            <View style={styles.orLine} />
          </View>

          <View style={styles.actionRow}>
            <View style={styles.bioIcons}>
              <Pressable onPress={() => promptFingerprint().then((ok) => ok && onSuccess())}>
                <MaterialCommunityIcons
                  color="#2A2A2A"
                  name="face-recognition"
                  size={34}
                />
              </Pressable>
              <Pressable onPress={() => promptFingerprint().then((ok) => ok && onSuccess())}>
                <MaterialCommunityIcons
                  color="#2A2A2A"
                  name="fingerprint"
                  size={34}
                />
              </Pressable>
            </View>
            <Pressable onPress={() => submit()} style={styles.loginBtn}>
              <Text style={styles.loginText}>Login</Text>
            </Pressable>
          </View>

          <Pressable onPress={() => setPin("")} style={styles.differentUser}>
            <Text style={styles.differentUserText}>Different User?</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

function RailOneWordmark() {
  return (
    <View style={styles.wordmark}>
      <Text style={styles.wordmarkText}>Ra</Text>
      <View style={styles.iWrap}>
        <View style={styles.iDot} />
        <View style={styles.iStem} />
      </View>
      <Text style={styles.wordmarkText}>lOne</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: 28,
  },
  wordmark: {
    alignItems: "flex-end",
    alignSelf: "center",
    flexDirection: "row",
    marginTop: 42,
  },
  wordmarkText: {
    color: "#3A3A3A",
    fontFamily: "Montserrat_700Bold",
    fontSize: 36,
    letterSpacing: -0.8,
  },
  iWrap: {
    alignItems: "center",
    marginBottom: 5,
    marginHorizontal: 1,
  },
  iDot: {
    backgroundColor: "#F47B20",
    borderRadius: 4,
    height: 8,
    marginBottom: 3,
    width: 8,
  },
  iStem: {
    backgroundColor: "#3A3A3A",
    borderRadius: 1,
    height: 24,
    width: 4,
  },
  title: {
    color: "#1E3A5F",
    fontFamily: "Montserrat_700Bold",
    fontSize: 22,
    marginTop: 56,
    textAlign: "center",
  },
  welcome: {
    color: "#8E9AAB",
    fontFamily: "Montserrat_400Regular",
    fontSize: 16,
    marginTop: 22,
    textAlign: "center",
  },
  hint: {
    color: "#9AA3AE",
    fontFamily: "Montserrat_400Regular",
    fontSize: 15,
    marginTop: 28,
    textAlign: "center",
  },
  pinRow: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    marginTop: 16,
  },
  pinBox: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#7EC4E4",
    borderRadius: 10,
    borderWidth: 1.5,
    height: 52,
    justifyContent: "center",
    width: 42,
  },
  pinDot: {
    backgroundColor: "#1E3A5F",
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  hiddenInput: {
    height: 0,
    opacity: 0,
    position: "absolute",
    width: 0,
  },
  error: {
    color: "#D64545",
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
    marginTop: 8,
    textAlign: "center",
  },
  linkRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
    paddingHorizontal: 4,
  },
  link: {
    color: "#1E3A5F",
    fontFamily: "Montserrat_700Bold",
    fontSize: 14,
  },
  orRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
    marginTop: 54,
  },
  orLine: {
    borderColor: "#C5CED6",
    borderStyle: "dashed",
    borderTopWidth: 1,
    flex: 1,
  },
  orText: {
    color: "#B0B8C0",
    fontFamily: "Montserrat_400Regular",
    fontSize: 13,
  },
  actionRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 36,
  },
  bioIcons: {
    alignItems: "center",
    flexDirection: "row",
    gap: 16,
  },
  loginBtn: {
    borderColor: "#3D7EE8",
    borderRadius: 28,
    borderWidth: 1.5,
    paddingHorizontal: 36,
    paddingVertical: 10,
  },
  loginText: {
    color: "#2F6FE0",
    fontFamily: "Montserrat_700Bold",
    fontSize: 16,
  },
  differentUser: {
    marginTop: 72,
  },
  differentUserText: {
    color: "#1E3A5F",
    fontFamily: "Montserrat_700Bold",
    fontSize: 16,
    textAlign: "center",
  },
});
