import { DEFAULT_MPIN, promptFingerprint } from "@/constants/auth";
import { BOOKING } from "@/constants/ticket";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  InteractionManager,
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

  const focusPin = () => {
    inputRef.current?.focus();
  };

  const submit = (nextPin = pin) => {
    if (nextPin.length < PIN_LENGTH) {
      setError("Enter mPIN");
      return;
    }
    if (nextPin !== DEFAULT_MPIN) {
      setError("Incorrect mPIN");
      setPin("");
      focusPin();
      return;
    }
    setError("");
    onSuccess();
  };

  useEffect(() => {
    const task = InteractionManager.runAfterInteractions(focusPin);
    const retry = setTimeout(focusPin, 350);
    return () => {
      task.cancel();
      clearTimeout(retry);
    };
  }, []);

  const onChangePin = (text) => {
    const next = text.replace(/\D/g, "").slice(0, PIN_LENGTH);
    setPin(next);
    setError("");
    if (next.length === PIN_LENGTH) submit(next);
  };

  return (
    <LinearGradient colors={["#DCF3FB", "#EDF9FD", "#FAFDFF"]} style={styles.fill}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.fill}>
        <View style={styles.body}>
          <RailOneWordmark />

          <Text style={styles.title}>Login using mPIN</Text>
          <Text style={styles.welcome}>
            Welcome {BOOKING.passengerName}!
          </Text>
          <Text style={styles.hint}>Enter mPIN below</Text>

          <View style={styles.pinRow}>
            {Array.from({ length: PIN_LENGTH }, (_, index) => (
              <View key={index} pointerEvents="none" style={styles.pinBox}>
                {pin[index] ? <View style={styles.pinDot} /> : null}
              </View>
            ))}
            <TextInput
              autoComplete="off"
              autoFocus
              caretHidden
              importantForAutofill="no"
              inputMode="numeric"
              keyboardType="number-pad"
              maxLength={PIN_LENGTH}
              onChangeText={onChangePin}
              ref={inputRef}
              showSoftInputOnFocus
              style={styles.pinInput}
              underlineColorAndroid="transparent"
              value={pin}
            />
          </View>
          <View style={styles.linkRow}>
            <Text style={styles.link}>Forgot Password?</Text>
            <Text style={styles.link}>Reset mPIN?</Text>
          </View>
          <Text style={styles.error}>{error}</Text>

          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>Or login using biometric</Text>
            <View style={styles.orLine} />
          </View>

          <View style={styles.actionRow}>
            <View style={styles.bioIcons}>
              <Pressable onPress={() => promptFingerprint().then((ok) => ok && onSuccess())}>
                <FaceIdIcon />
              </Pressable>
              <Pressable onPress={() => promptFingerprint().then((ok) => ok && onSuccess())}>
                <MaterialCommunityIcons
                  color="#4A4A4A"
                  name="fingerprint"
                  size={35}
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
      <Text style={styles.wordmarkLight}>Ra</Text>
      <View style={styles.iWrap}>
        <View style={styles.iDot} />
        <View style={styles.iStem} />
      </View>
      <Text style={styles.wordmarkBold}>lOne</Text>
    </View>
  );
}

function FaceIdIcon() {
  return (
    <View style={styles.face}>
      <View style={[styles.faceCorner, styles.faceTL]} />
      <View style={[styles.faceCorner, styles.faceTR]} />
      <View style={[styles.faceCorner, styles.faceBL]} />
      <View style={[styles.faceCorner, styles.faceBR]} />
      <View style={[styles.faceEye, { left: 10.5 }]} />
      <View style={[styles.faceEye, { right: 10.5 }]} />
      <View style={styles.faceNose} />
      <View style={styles.faceSmile} />
    </View>
  );
}

const NAVY = "#14295A";
const BODY_TEXT = "#3F3F46";
const FACE_STROKE = "#4A4A4A";

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: 24,
  },
  wordmark: {
    alignItems: "flex-end",
    alignSelf: "center",
    flexDirection: "row",
    marginTop: 40,
  },
  wordmarkLight: {
    color: "#2F2F2F",
    fontFamily: "Montserrat_400Regular",
    fontSize: 29,
    letterSpacing: -0.4,
    lineHeight: 36,
  },
  wordmarkBold: {
    color: "#3A3A3A",
    fontFamily: "Montserrat_700Bold",
    fontSize: 29,
    letterSpacing: -0.6,
    lineHeight: 36,
  },
  iWrap: {
    alignItems: "center",
    marginBottom: 8,
    marginHorizontal: 0.5,
  },
  iDot: {
    backgroundColor: "#F26B1D",
    borderRadius: 4,
    height: 7,
    marginBottom: 3,
    width: 7,
  },
  iStem: {
    backgroundColor: "#2F2F2F",
    height: 15,
    width: 2.2,
  },
  title: {
    color: "#3D4451",
    fontFamily: "Montserrat_700Bold",
    fontSize: 18,
    marginTop: 61,
    textAlign: "center",
  },
  welcome: {
    color: BODY_TEXT,
    fontFamily: "Montserrat_400Regular",
    fontSize: 13,
    marginTop: 22,
    textAlign: "center",
  },
  hint: {
    color: BODY_TEXT,
    fontFamily: "Montserrat_400Regular",
    fontSize: 13,
    marginTop: 22,
    textAlign: "center",
  },
  pinRow: {
    flexDirection: "row",
    gap: 11,
    marginTop: 13,
  },
  pinInput: {
    bottom: 0,
    color: "transparent",
    fontSize: 16,
    left: 0,
    opacity: 0.02,
    position: "absolute",
    right: 0,
    top: 0,
  },
  pinBox: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#8FD3EC",
    borderRadius: 9,
    borderWidth: 1.2,
    flex: 1,
    height: 47,
    justifyContent: "center",
  },
  pinDot: {
    backgroundColor: NAVY,
    borderRadius: 5,
    height: 10,
    width: 10,
  },
  linkRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 13,
  },
  link: {
    color: NAVY,
    fontFamily: "Montserrat_700Bold",
    fontSize: 12.5,
  },
  error: {
    color: "#D64545",
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
    height: 18,
    marginTop: 14,
    textAlign: "center",
  },
  orRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    marginTop: 44,
  },
  orLine: {
    borderColor: "#B9C2CC",
    borderStyle: "dotted",
    borderTopWidth: 1,
    flex: 1,
  },
  orText: {
    color: "#6B6F76",
    fontFamily: "Montserrat_500Medium",
    fontSize: 13,
  },
  actionRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 47,
  },
  bioIcons: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
  },
  face: {
    height: 31,
    width: 31,
  },
  faceCorner: {
    borderColor: FACE_STROKE,
    height: 10,
    position: "absolute",
    width: 10,
  },
  faceTL: {
    borderLeftWidth: 1.6,
    borderTopLeftRadius: 5,
    borderTopWidth: 1.6,
    left: 0,
    top: 0,
  },
  faceTR: {
    borderRightWidth: 1.6,
    borderTopRightRadius: 5,
    borderTopWidth: 1.6,
    right: 0,
    top: 0,
  },
  faceBL: {
    borderBottomLeftRadius: 5,
    borderBottomWidth: 1.6,
    borderLeftWidth: 1.6,
    bottom: 0,
    left: 0,
  },
  faceBR: {
    borderBottomRightRadius: 5,
    borderBottomWidth: 1.6,
    borderRightWidth: 1.6,
    bottom: 0,
    right: 0,
  },
  faceEye: {
    backgroundColor: FACE_STROKE,
    borderRadius: 1,
    height: 5,
    position: "absolute",
    top: 10,
    width: 1.8,
  },
  faceNose: {
    backgroundColor: FACE_STROKE,
    height: 6,
    left: 14.8,
    position: "absolute",
    top: 11,
    width: 1.4,
  },
  faceSmile: {
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    borderBottomWidth: 1.6,
    borderColor: FACE_STROKE,
    borderLeftWidth: 1.6,
    borderRightWidth: 1.6,
    borderTopWidth: 0,
    height: 5,
    left: 10,
    position: "absolute",
    top: 18,
    width: 11,
  },
  loginBtn: {
    alignItems: "center",
    backgroundColor: "#E8F2FD",
    borderColor: "#5B8FD9",
    borderRadius: 24,
    borderWidth: 1,
    height: 39,
    justifyContent: "center",
    width: 106,
  },
  loginText: {
    color: "#1F5FC4",
    fontFamily: "Montserrat_700Bold",
    fontSize: 14,
  },
  differentUser: {
    marginTop: 46,
  },
  differentUserText: {
    color: NAVY,
    fontFamily: "Montserrat_700Bold",
    fontSize: 14.5,
    textAlign: "center",
  },
});

