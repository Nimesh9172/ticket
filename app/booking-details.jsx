import {
  BOOKING,
  getBookingDates,
  HEADER_BLUE,
  useBookingVersion,
} from "@/constants/ticket";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import * as Brightness from "expo-brightness";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
    memo,
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import {
    Image,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import Animated, {
    cancelAnimation,
    Easing,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const PAGE_BACKGROUND = "#E6E6E6";
const TICKET_PAPER = "#F7F7F7";

const PREVIEW_HEIGHT = 196;
const PREVIEW_SIDE_WIDTH = 24;
const PREVIEW_DASH_COUNT = 28;

/** Side strip of the preview banner: rotated label next to a dashed edge. */
function PreviewSideStrip({ side, label }) {
  const isLeft = side === "left";
  return (
    <View
      pointerEvents="none"
      style={[
        styles.previewSide,
        isLeft ? styles.previewSideLeft : styles.previewSideRight,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.previewSideText,
          isLeft ? styles.previewSideTextLeft : styles.previewSideTextRight,
        ]}
      >
        {label}
      </Text>
      <View
        style={[
          styles.previewDashColumn,
          isLeft ? styles.previewDashColumnLeft : styles.previewDashColumnRight,
        ]}
      >
        {Array.from({ length: PREVIEW_DASH_COUNT }, (_, i) => (
          <View key={i} style={styles.previewDash} />
        ))}
      </View>
    </View>
  );
}

/** Initial preview countdown (displayed as 05:00). */
const PREVIEW_DURATION_SEC = 5 * 60;

const TIMER_DIGIT_HEIGHT = 48;
const TIMER_PAIR_WIDTH = 50;
const TIMER_ROLL_MS = 480;

const TIMER_ROLL_TIMING = {
  duration: TIMER_ROLL_MS,
  easing: Easing.out(Easing.cubic),
};

function getMmSsParts(totalSeconds) {
  const clamped = Math.max(0, totalSeconds);
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return {
    mm: String(m).padStart(2, "0"),
    ss: String(s).padStart(2, "0"),
  };
}

/**
 * Minutes and seconds each roll as one two-digit block, so both glyphs move
 * together. The new pair sits above the settled pair and both slide down one cell.
 */
const RollingTimerPair = memo(function RollingTimerPair({ value }) {
  const translateY = useSharedValue(-TIMER_DIGIT_HEIGHT);
  const [incoming, setIncoming] = useState(value);
  const [settled, setSettled] = useState(value);
  const settledRef = useRef(value);
  const rollingRef = useRef(false);
  const pendingRef = useRef(null);

  const reelStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const settle = useCallback((next) => {
    settledRef.current = next;
    rollingRef.current = false;
    setSettled(next);
  }, []);

  useEffect(() => {
    if (value === settledRef.current) return;
    pendingRef.current = value;
    rollingRef.current = true;
    setIncoming(value);
  }, [value]);

  useLayoutEffect(() => {
    if (!rollingRef.current) {
      if (incoming === settled) translateY.value = -TIMER_DIGIT_HEIGHT;
      return;
    }
    const next = pendingRef.current;
    if (next == null || incoming !== next) return;
    pendingRef.current = null;

    cancelAnimation(translateY);
    translateY.value = -TIMER_DIGIT_HEIGHT;
    translateY.value = withTiming(0, TIMER_ROLL_TIMING, (finished) => {
      if (finished) runOnJS(settle)(next);
    });
  }, [incoming, settle, settled, translateY]);

  return (
    <View collapsable={false} style={styles.previewTimerPairSlot}>
      <Animated.View style={[styles.previewTimerReel, reelStyle]}>
        <Text style={styles.previewTimerPairText}>{incoming}</Text>
        <Text style={styles.previewTimerPairText}>{settled}</Text>
      </Animated.View>
    </View>
  );
});

/** Fills left to right as the preview countdown elapses. */
const PreviewTimeBar = memo(function PreviewTimeBar() {
  const [secondsLeft, setSecondsLeft] = useState(PREVIEW_DURATION_SEC);
  const [trackWidth, setTrackWidth] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const filled = 1 - secondsLeft / PREVIEW_DURATION_SEC;

  return (
    <View
      pointerEvents="none"
      style={styles.previewTimeTrack}
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
    >
      <View
        style={[
          styles.previewTimeFill,
          { width: Math.max(0, trackWidth * filled) },
        ]}
      />
    </View>
  );
});

const PreviewCountdownTimer = memo(function PreviewCountdownTimer() {
  const [previewSecondsLeft, setPreviewSecondsLeft] =
    useState(PREVIEW_DURATION_SEC);

  useEffect(() => {
    const id = setInterval(() => {
      setPreviewSecondsLeft((prev) => (prev <= 0 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const { mm: timerMm, ss: timerSs } = getMmSsParts(previewSecondsLeft);

  return (
    <View style={styles.previewTimerWrap}>
      <View style={styles.previewTimerRow}>
        <RollingTimerPair value={timerMm} />
        <Text style={styles.previewTimerColon}>:</Text>
        <RollingTimerPair value={timerSs} />
      </View>
    </View>
  );
});

function DetailField({ label, value, align }) {
  const right = align === "right";
  return (
    <View style={[styles.field, right && styles.fieldRight]}>
      <Text style={[styles.fieldLabel, right && styles.textRight]}>
        {label}
      </Text>
      <Text style={[styles.fieldValue, right && styles.textRight]}>
        {value}
      </Text>
    </View>
  );
}

export default function BookingDetails() {
  const router = useRouter();
  const bookingVersion = useBookingVersion();
  const dates = useMemo(() => getBookingDates(), [bookingVersion]);

  useFocusEffect(
    useCallback(() => {
      let previousBrightness = null;
      let active = true;

      const restoreBrightness = async () => {
        try {
          if (Platform.OS === "android") {
            await Brightness.restoreSystemBrightnessAsync();
            return;
          }
          if (previousBrightness == null) return;
          await Brightness.setBrightnessAsync(previousBrightness);
        } catch {
          // Brightness APIs are unavailable on some platforms/web.
        }
      };

      (async () => {
        try {
          previousBrightness = await Brightness.getBrightnessAsync();
          if (!active) return;
          await Brightness.setBrightnessAsync(1);
          if (!active) {
            await restoreBrightness();
          }
        } catch {
          // Brightness APIs are unavailable on some platforms/web.
        }
      })();

      return () => {
        active = false;
        restoreBrightness();
      };
    }, []),
  );

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" backgroundColor={HEADER_BLUE} />
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
      >
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Pressable onPress={handleBackPress} style={styles.backButton}>
                <MaterialCommunityIcons
                  name="arrow-left"
                  color="#FFFFFF"
                  size={20}
                />
              </Pressable>
              <View>
                <Text style={styles.headerTitle}>Booking Details</Text>
                <Text style={styles.headerSubTitle}>
                  Mobile: {BOOKING.mobile}
                </Text>
              </View>
            </View>
            <View style={styles.shareButton}>
              <MaterialCommunityIcons name="menu" color="#FFFFFF" size={26} />
            </View>
          </View>
        </View>

        <View style={styles.thankYouBand}>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            numberOfLines={1}
            style={styles.thankYou}
          >
            {BOOKING.thankYou}
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.ticketCard}>
            <View style={styles.previewBlueStrip} />
            <View style={styles.previewCard}>
              <Image
                fadeDuration={0}
                resizeMode="cover"
                source={require("../assets/images/ticketbg.png")}
                style={styles.previewImage}
              />
              <PreviewSideStrip side="left" label="INDIAN RAILWAYS" />
              <PreviewSideStrip side="right" label="भारतीय रेल" />
              <View style={styles.previewContent}>
                <Text style={styles.dynamicPreview}>
                  {BOOKING.previewHeading}
                </Text>
                <PreviewCountdownTimer />
                <Text style={styles.previewLabel}>{BOOKING.previewLabel}</Text>
                <Text style={styles.previewDate}>{dates.previewDateTime}</Text>
                <Text style={styles.previewCode}>{BOOKING.bookingCode}</Text>
                <Text style={styles.previewTransfer}>
                  {BOOKING.nonTransferable}
                </Text>
              </View>
              <PreviewTimeBar />
            </View>

            <View style={styles.ticketBody}>
              <View style={styles.seasonRow}>
                <View>
                  <Text style={styles.fieldLabel}>Season Ticket</Text>
                  <Text style={styles.fieldValue}>{BOOKING.seasonId}</Text>
                </View>
                <View style={styles.activeBadge}>
                  <View style={styles.activeDot} />
                  <Text style={styles.activeText}>{BOOKING.status}</Text>
                </View>
              </View>

              <View style={styles.gridRow}>
                <DetailField label="Source" value={BOOKING.source} />
                <DetailField
                  align="right"
                  label="Destination"
                  value={BOOKING.destination}
                />
              </View>
              <View style={styles.gridRow}>
                <DetailField label="Distance" value={BOOKING.distance} />
                <DetailField
                  align="right"
                  label="Booked on"
                  value={dates.bookedOn}
                />
              </View>
              <View style={styles.gridRow}>
                <DetailField label="Ticket Type" value={BOOKING.ticketType} />
                <DetailField
                  align="right"
                  label="Train Types"
                  value={BOOKING.trainTypes}
                />
              </View>
              <View style={styles.gridRow}>
                <DetailField label="Class" value={BOOKING.travelClass} />
                <DetailField align="right" label="Fare" value={BOOKING.fare} />
              </View>
              <View style={styles.gridRow}>
                <DetailField label="Valid From" value={dates.validFrom} />
                <DetailField
                  align="right"
                  label="Valid Upto"
                  value={dates.validUpto}
                />
              </View>

              <View style={styles.viaPill}>
                <MaterialCommunityIcons
                  name="call-split"
                  color="#4E4946"
                  size={14}
                  style={styles.viaIcon}
                />
                <Text style={styles.viaText}>{BOOKING.via}</Text>
              </View>

              <View style={styles.tearRow}>
                <View style={styles.tearLine} />
                <View style={[styles.tearNotch, styles.tearNotchLeft]} />
                <View style={[styles.tearNotch, styles.tearNotchRight]} />
              </View>

              <View style={styles.gridRow}>
                <DetailField label="Name" value={BOOKING.passengerName} />
                <DetailField align="right" label="Age" value={BOOKING.age} />
              </View>
              <View style={styles.gridRowLast}>
                <DetailField
                  label={BOOKING.idTypeLabel}
                  value={BOOKING.idType}
                />
                <DetailField
                  align="right"
                  label="ID Number"
                  value={BOOKING.idNumber}
                />
              </View>
            </View>
            <View style={styles.ticketBlueBar} />
          </View>

          <View style={styles.noteBanner}>
            <Text style={styles.noteText}>
              Note: This ticket is non refundable. Ticket is stored locally on
              the device. Please do not change your handset or perform factory
              reset.
            </Text>
          </View>

          <View style={styles.qrWrap}>
            <QRCode
              value={dates.qrValue}
              size={225}
              color="#15110F"
              backgroundColor={TICKET_PAPER}
              quietZone={0}
            />
          </View>

          <View style={styles.didYouKnow}>
            <Text style={styles.didYouKnowTitle}>Do you know?</Text>
            <Text style={styles.didYouKnowText}>
              IR recovers only 57% of cost of travel on an average.
            </Text>
            <Text style={styles.didYouKnowText}>
              {
                "This ticket is booked on a personal user ID. It's sale/purchase is "
              }
              an offence u/s 143 of the Railways Act, 1989
            </Text>
            <Text style={styles.didYouKnowText}>
              For enquiry and integrated railway helpline, please dial 139.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: HEADER_BLUE,
  },
  scroll: {
    backgroundColor: PAGE_BACKGROUND,
  },
  header: {
    backgroundColor: HEADER_BLUE,
    paddingBottom: 12,
    paddingHorizontal: 14,
    paddingTop: 8,
  },
  headerRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  headerLeft: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  backButton: {
    alignItems: "center",
    borderColor: "#FFFFFF",
    borderRadius: 30,
    borderWidth: 1.5,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  shareButton: {
    alignItems: "center",
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_500Medium",
    fontSize: 18,
    lineHeight: 22,
  },
  headerSubTitle: {
    color: "rgba(255,255,255,0.8)",
    fontFamily: "Montserrat_400Regular",
    fontSize: 12,
  },
  thankYouBand: {
    backgroundColor: "#FFFFFF",
    paddingBottom: 10,
    paddingHorizontal: 10,
    paddingTop: 12,
  },
  content: {
    paddingBottom: 28,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  thankYou: {
    color: "#6E6764",
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
    textAlign: "center",
  },
  ticketCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.08)",
    overflow: "hidden",
  },
  ticketBody: {
    backgroundColor: "#FFFFFF",
    paddingBottom: 8,
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  previewBlueStrip: {
    backgroundColor: "#B0D8E2",
    height: 16,
    width: "100%",
  },
  previewCard: {
    alignSelf: "stretch",
    backgroundColor: "#0B0B0B",
    height: PREVIEW_HEIGHT,
    justifyContent: "center",
    overflow: "hidden",
    width: "100%",
  },
  previewImage: {
    height: "100%",
    left: 0,
    position: "absolute",
    top: 0,
    width: "100%",
  },
  previewSide: {
    backgroundColor: "#0B0B0B",
    bottom: 0,
    position: "absolute",
    top: 0,
    width: PREVIEW_SIDE_WIDTH,
  },
  previewSideLeft: {
    left: 0,
  },
  previewSideRight: {
    right: 0,
  },
  previewSideText: {
    color: "#A6A6A6",
    fontSize: 13,
    fontWeight: "700",
    left: (PREVIEW_SIDE_WIDTH - 1 - PREVIEW_HEIGHT) / 2,
    letterSpacing: 0.3,
    lineHeight: 18,
    position: "absolute",
    textAlign: "center",
    top: (PREVIEW_HEIGHT - 18) / 2,
    width: PREVIEW_HEIGHT,
  },
  previewSideTextLeft: {
    fontFamily: "Montserrat_700Bold",
    transform: [{ rotate: "-90deg" }],
  },
  previewSideTextRight: {
    fontSize: 16,
    left: (PREVIEW_SIDE_WIDTH + 1 - PREVIEW_HEIGHT) / 2,
    transform: [{ rotate: "90deg" }],
  },
  previewDashColumn: {
    bottom: 0,
    justifyContent: "space-evenly",
    position: "absolute",
    top: 0,
    width: 1,
  },
  previewDashColumnLeft: {
    right: 0,
  },
  previewDashColumnRight: {
    left: 0,
  },
  previewDash: {
    backgroundColor: "#FFFFFF",
    height: 6,
    width: 1,
  },
  previewContent: {
    alignItems: "center",
    paddingHorizontal: PREVIEW_SIDE_WIDTH + 4,
  },
  previewTimeTrack: {
    backgroundColor: "#D5D5D5",
    bottom: 0,
    height: 5,
    left: 0,
    position: "absolute",
    right: 0,
  },
  previewTimeFill: {
    backgroundColor: "#B0D8E2",
    height: "100%",
  },
  previewHeading: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_700Bold",
    fontSize: 13,
  },
  previewTimerWrap: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  previewTimerRow: {
    alignItems: "center",
    borderRadius: 1,
    flexDirection: "row",
    height: TIMER_DIGIT_HEIGHT,
    justifyContent: "center",
    overflow: "hidden",
  },
  previewTimerPairSlot: {
    borderRadius: 1,
    height: TIMER_DIGIT_HEIGHT,
    overflow: "hidden",
    width: TIMER_PAIR_WIDTH,
  },
  previewTimerReel: {
    left: 0,
    position: "absolute",
    top: 0,
    width: TIMER_PAIR_WIDTH,
  },
  previewTimerColon: {
    color: "#FF3D00",
    fontFamily: "Montserrat_800ExtraBold",
    fontSize: 32,
    height: TIMER_DIGIT_HEIGHT,
    includeFontPadding: false,
    lineHeight: TIMER_DIGIT_HEIGHT,
    marginHorizontal: 6,
    textAlign: "center",
    width: 14,
  },
  previewTimerPairText: {
    color: "#FF3D00",
    fontFamily: "Montserrat_700Bold",
    fontSize: 34,
    height: TIMER_DIGIT_HEIGHT,
    includeFontPadding: false,
    letterSpacing: 1,
    lineHeight: TIMER_DIGIT_HEIGHT,
    textAlign: "center",
    width: TIMER_PAIR_WIDTH,
  },
  previewLabel: {
    color: "#E6E6E6",
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  previewDate: {
    color: "#FFB21E",
    fontFamily: "Montserrat_700Bold",
    fontSize: 20,
    lineHeight: 28,
    marginTop: 2,
  },
  previewCode: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_700Bold",
    fontSize: 12,
    lineHeight: 17,
    marginTop: 1,
  },
  previewTransfer: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
    lineHeight: 16,
  },
  seasonRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  activeBadge: {
    alignItems: "center",
    backgroundColor: "#D8F5C8",
    borderRadius: 16,
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  activeDot: {
    backgroundColor: "#2EAE3A",
    borderRadius: 2.5,
    height: 4,
    width: 4,
  },
  activeText: {
    color: "#2EAE3A",
    fontFamily: "Montserrat_700Bold",
    fontSize: 10,
  },
  gridRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 13,
  },
  gridRowLast: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  field: {
    flex: 1,
  },
  fieldRight: {
    alignItems: "flex-end",
  },
  fieldLabel: {
    color: "#6E6866",
    fontFamily: "Montserrat_700Bold",
    fontSize: 11,
    includeFontPadding: false,
    marginBottom: 1,
  },
  fieldValue: {
    color: "#2B2422",
    fontFamily: "Montserrat_700Bold",
    fontSize: 12,
    includeFontPadding: false,
  },
  textRight: {
    textAlign: "right",
  },
  viaPill: {
    alignItems: "center",
    alignSelf: "stretch",
    backgroundColor: "#FAF9F8",
    borderColor: "#F0EEEE",
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    marginBottom: 16,
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  viaIcon: {
    transform: [{ rotate: "90deg" }],
  },
  viaText: {
    color: "#4E4946",
    fontFamily: "Montserrat_700Bold",
    fontSize: 12,
  },
  tearRow: {
    height: 26,
    justifyContent: "center",
    marginBottom: 12,
    marginHorizontal: -14,
  },
  tearLine: {
    borderColor: "#B9C7D3",
    borderStyle: "dashed",
    borderTopWidth: 1,
    marginHorizontal: 18,
  },
  tearNotch: {
    backgroundColor: "#F5F5F5",
    borderRadius: 13,
    height: 26,
    position: "absolute",
    top: 0,
    width: 26,
  },
  tearNotchLeft: {
    left: -13,
  },
  tearNotchRight: {
    right: -13,
  },
  ticketBlueBar: {
    backgroundColor: "#B0D8E2",
    height: 14,
    width: "100%",
  },
  noteBanner: {
    backgroundColor: "#FDECEA",
    borderRadius: 10,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  noteText: {
    color: "#E25A5A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
  },
  qrWrap: {
    alignItems: "center",
    backgroundColor: TICKET_PAPER,
    width: "100%",
    marginTop: 8,
    paddingBottom: 17,
    paddingTop: 22,
  },
  didYouKnow: {
    backgroundColor: TICKET_PAPER,
    borderTopColor: "#E3CECB",
    borderTopWidth: 1,
    paddingBottom: 6,
    paddingHorizontal: 10,
    paddingTop: 12,
  },
  didYouKnowTitle: {
    color: "#36302B",
    fontFamily: "Montserrat_700Bold",
    fontSize: 20,
    marginBottom: 8,
  },
  didYouKnowText: {
    color: "#9B8E84",
    fontFamily: "Montserrat_400Regular",
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 10,
  },
  dynamicPreview: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_700Bold",
    fontSize: 15,
    textAlign: "center",
  },
});
