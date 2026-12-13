import { requestLogout } from "@/constants/auth";
import { BOOKING, useBookingVersion } from "@/constants/ticket";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Modal,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const PURPLE = "#7C6BF2";
const DRAWER_RATIO = 0.86;

const MENU_ITEMS = [
  { icon: "train", label: "Show/Hide Services" },
  { icon: "comment-question-outline", label: "FAQs" },
  { icon: "headset", label: "Help & Support" },
  { icon: "star-outline", label: "Reserved Services - Counter" },
  { icon: "information-outline", label: "About" },
  { icon: "thumb-up-outline", label: "Rate Us" },
  { icon: "share-variant", label: "Share", action: "share" },
];

export function MenuDrawer({ visible, onClose }) {
  useBookingVersion();
  const width = Math.round(Dimensions.get("window").width * DRAWER_RATIO);
  const translateX = useRef(new Animated.Value(width)).current;
  const closing = useRef(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (visible) setMounted(true);
  }, [visible]);

  const slideIn = () => {
    closing.current = false;
    translateX.setValue(width);
    Animated.timing(translateX, {
      toValue: 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    Animated.timing(translateX, {
      toValue: width,
      duration: 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      closing.current = false;
      setMounted(false);
      onClose();
    });
  };

  const onItemPress = (item) => {
    if (item.action === "share") {
      Share.share({ message: "RailOne" }).catch(() => {});
    }
  };

  if (!mounted) return null;

  return (
    <Modal
      animationType="none"
      onRequestClose={close}
      onShow={slideIn}
      statusBarTranslucent
      transparent
      visible
    >
      <View style={styles.row}>
        <Pressable onPress={close} style={styles.scrim} />
        <Animated.View style={[styles.drawer, { width, transform: [{ translateX }] }]}>
          <SafeAreaView edges={["top", "bottom"]} style={styles.fill}>
            <View style={styles.avatar}>
              <MaterialCommunityIcons color="#FFFFFF" name="account" size={54} />
            </View>
            <Text style={styles.name}>{BOOKING.passengerName}</Text>

            <View style={styles.wallet}>
              <View style={styles.walletIcon}>
                <MaterialCommunityIcons color="#FFFFFF" name="wallet" size={18} />
              </View>
              <View style={styles.walletCopy}>
                <Text style={styles.walletLabel}>R-Wallet</Text>
                <Text style={styles.walletAmount}>₹ 10.00</Text>
              </View>
              <View style={styles.addMoney}>
                <Text style={styles.addMoneyText}>Add Money</Text>
              </View>
            </View>

            <View style={styles.list}>
              {MENU_ITEMS.map((item) => (
                <Pressable
                  key={item.label}
                  onPress={() => onItemPress(item)}
                  style={styles.item}
                >
                  <MaterialCommunityIcons color={PURPLE} name={item.icon} size={22} />
                  <Text style={styles.itemText}>{item.label}</Text>
                </Pressable>
              ))}

              <View style={styles.divider} />

              <Pressable
                onPress={() => {
                  setMounted(false);
                  onClose();
                  requestLogout();
                }}
                style={styles.item}
              >
                <MaterialCommunityIcons color={PURPLE} name="logout" size={22} />
                <Text style={styles.itemText}>Log Out</Text>
              </Pressable>
            </View>

            <Text style={styles.version}>V-2.1.85-259</Text>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: "row",
  },
  scrim: {
    flex: 1,
  },
  drawer: {
    backgroundColor: "#FFFFFF",
    borderBottomLeftRadius: 28,
    borderTopLeftRadius: 28,
    elevation: 16,
    overflow: "hidden",
    shadowColor: "#1A1A2E",
    shadowOffset: { width: -6, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  fill: {
    flex: 1,
  },
  avatar: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: "#3B9AE8",
    borderRadius: 46,
    height: 92,
    justifyContent: "center",
    marginTop: 18,
    width: 92,
  },
  name: {
    color: "#1A1A1A",
    fontFamily: "Montserrat_700Bold",
    fontSize: 18,
    marginTop: 14,
    textAlign: "center",
  },
  wallet: {
    alignItems: "center",
    backgroundColor: "#F3F1FA",
    borderRadius: 16,
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 22,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  walletIcon: {
    alignItems: "center",
    backgroundColor: PURPLE,
    borderRadius: 16,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  walletCopy: {
    flex: 1,
    marginLeft: 10,
  },
  walletLabel: {
    color: "#8B909A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
  },
  walletAmount: {
    color: "#1A1A1A",
    fontFamily: "Montserrat_700Bold",
    fontSize: 15,
  },
  addMoney: {
    backgroundColor: "#2F6FE4",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addMoneyText: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_700Bold",
    fontSize: 13,
  },
  list: {
    marginTop: 18,
    paddingHorizontal: 8,
  },
  item: {
    alignItems: "center",
    flexDirection: "row",
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  itemText: {
    color: "#3A3A3A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 15,
  },
  divider: {
    backgroundColor: "#E3DFF5",
    height: 1,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  version: {
    color: "#B0B4BC",
    fontFamily: "Montserrat_400Regular",
    fontSize: 12,
    marginBottom: 16,
    marginTop: "auto",
    textAlign: "center",
  },
});
