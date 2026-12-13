import { BottomNav } from "@/components/home/BottomNav";
import { bottomNavItems } from "@/constants/home";
import { BOOKING, useBookingVersion } from "@/constants/ticket";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const LINK = "#1A6FE0";
const GREEN = "#1F9D4A";

export default function You() {
  const router = useRouter();
  useBookingVersion();
  const [biometricOn, setBiometricOn] = useState(true);
  const name = BOOKING.passengerName;

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.navigate("/");
  };

  return (
    <View style={styles.fill}>
      <StatusBar style="dark" />
      <ScrollView
        bounces={false}
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={["#D4F2FC", "#EAF7FD", "#FFFFFF"]}
          style={styles.header}
        >
          <SafeAreaView edges={["top"]}>
            <Pressable onPress={goBack} style={styles.back}>
              <MaterialCommunityIcons color={LINK} name="arrow-left" size={22} />
            </Pressable>

            <View style={styles.avatar}>
              <MaterialCommunityIcons color="#FFFFFF" name="account" size={62} />
            </View>
            <Text style={styles.name}>{name}</Text>

            <View style={styles.linkRow}>
              <View style={styles.linkItem}>
                <MaterialCommunityIcons color={LINK} name="eye-outline" size={16} />
                <Text style={styles.linkText}>View Details</Text>
              </View>
              <Text style={styles.linkDivider}>|</Text>
              <View style={styles.linkItem}>
                <MaterialCommunityIcons color={LINK} name="pencil" size={15} />
                <Text style={styles.linkText}>Edit Details</Text>
              </View>
            </View>

            <View style={styles.walletCard}>
              <View style={styles.walletLeft}>
                <View style={styles.walletIcon}>
                  <MaterialCommunityIcons color="#FFFFFF" name="wallet" size={22} />
                </View>
                <View>
                  <Text style={styles.walletLabel}>R-Wallet</Text>
                  <Text style={styles.walletAmount}>₹ 10.00</Text>
                </View>
              </View>
              <View style={styles.walletRight}>
                <MaterialCommunityIcons color="#7AA7E8" name="autorenew" size={26} />
                <View style={styles.addBtn}>
                  <Text style={styles.addText}>Add</Text>
                </View>
              </View>
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.completeCard}>
          <View style={styles.completeRow}>
            <Text style={styles.completeLabel}>Profile Complete</Text>
            <Text style={styles.completeValue}>100%</Text>
          </View>
          <View style={styles.completeTrack}>
            <View style={styles.completeFill} />
          </View>
        </View>

        <View style={styles.passengerCard}>
          <View style={styles.passengerHead}>
            <View style={styles.passengerTitleRow}>
              <View style={styles.peopleIcon}>
                <MaterialCommunityIcons
                  color="#E7A23A"
                  name="account-group"
                  size={22}
                />
              </View>
              <View style={styles.passengerTitles}>
                <Text style={styles.passengerTitle}>Saved Passengers</Text>
                <Text style={styles.passengerSub}>Add/Edit Passenger info</Text>
              </View>
            </View>
            <View style={styles.passengerActions}>
              <MaterialCommunityIcons color="#E0B15A" name="autorenew" size={24} />
              <View style={styles.yellowAdd}>
                <Text style={styles.yellowAddText}>Add</Text>
              </View>
            </View>
          </View>

          <View style={styles.personRow}>
            <View style={styles.personAvatar}>
              <MaterialCommunityIcons color="#E7A23A" name="account" size={22} />
            </View>
            <View style={styles.personCopy}>
              <Text style={styles.personName}>
                Ashish Harishchandra vishwakarma
              </Text>
              <View style={styles.personMeta}>
                <Text style={styles.personMetaText}>35 Y, M, NC | Veg</Text>
                <MaterialCommunityIcons
                  color={GREEN}
                  name="check-circle"
                  size={14}
                />
              </View>
            </View>
            <MaterialCommunityIcons color={GREEN} name="card-account-details-outline" size={18} />
            <MaterialCommunityIcons color="#8E8E8E" name="pencil-outline" size={18} />
            <MaterialCommunityIcons color="#C45B5B" name="trash-can-outline" size={18} />
          </View>
        </View>

        <View style={styles.tiles}>
          <View style={[styles.tile, styles.tileBlue]}>
            <MaterialCommunityIcons color="#3B82F6" name="cellphone-lock" size={34} />
            <Text style={styles.tileText}>Change{"\n"}Password</Text>
          </View>
          <View style={[styles.tile, styles.tileGreen]}>
            <MaterialCommunityIcons color="#3CB371" name="wallet-outline" size={34} />
            <Text style={styles.tileText}>My{"\n"}Account</Text>
          </View>
          <View style={[styles.tile, styles.tilePink]}>
            <Pressable
              onPress={() => setBiometricOn((on) => !on)}
              style={[styles.toggle, biometricOn && styles.toggleOn]}
            >
              {biometricOn ? <Text style={styles.toggleOnText}>On</Text> : null}
              <View style={styles.knob} />
              {biometricOn ? null : <Text style={styles.toggleOffText}>Off</Text>}
            </Pressable>
            <Text style={styles.tileText}>Biometric</Text>
          </View>
        </View>
      </ScrollView>

      <BottomNav active="You" items={bottomNavItems} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    backgroundColor: "#FFFFFF",
    flex: 1,
  },
  scroll: {
    paddingBottom: 120,
  },
  header: {
    paddingBottom: 8,
  },
  back: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: "#B9D7F5",
    borderRadius: 20,
    borderWidth: 1.5,
    height: 40,
    justifyContent: "center",
    marginLeft: 16,
    marginTop: 8,
    width: 40,
  },
  avatar: {
    alignItems: "center",
    alignSelf: "center",
    backgroundColor: "#3B9AE8",
    borderRadius: 52,
    height: 104,
    justifyContent: "center",
    marginTop: 8,
    width: 104,
  },
  name: {
    color: "#1A1A1A",
    fontFamily: "Montserrat_700Bold",
    fontSize: 20,
    marginTop: 14,
    textAlign: "center",
  },
  linkRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    justifyContent: "center",
    marginTop: 8,
  },
  linkItem: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
  },
  linkText: {
    color: LINK,
    fontFamily: "Montserrat_500Medium",
    fontSize: 13,
  },
  linkDivider: {
    color: "#9AA3AD",
    fontSize: 16,
  },
  walletCard: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    elevation: 3,
    flexDirection: "row",
    justifyContent: "space-between",
    marginHorizontal: 16,
    marginTop: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    shadowColor: "#8FB4D6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  walletLeft: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  walletIcon: {
    alignItems: "center",
    backgroundColor: "#22A34A",
    borderRadius: 10,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  walletLabel: {
    color: "#8A93A0",
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
  },
  walletAmount: {
    color: GREEN,
    fontFamily: "Montserrat_700Bold",
    fontSize: 16,
  },
  walletRight: {
    alignItems: "center",
    flexDirection: "row",
    gap: 12,
  },
  addBtn: {
    backgroundColor: "#1B6FEA",
    borderRadius: 22,
    paddingHorizontal: 22,
    paddingVertical: 8,
  },
  addText: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_700Bold",
    fontSize: 15,
  },
  completeCard: {
    borderColor: "#ECECEC",
    borderRadius: 16,
    borderWidth: 1,
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  completeRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  completeLabel: {
    color: "#4A4A4A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 14,
  },
  completeValue: {
    color: "#4A4A4A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 13,
  },
  completeTrack: {
    backgroundColor: "#E6E6E6",
    borderRadius: 6,
    height: 8,
    marginTop: 10,
    overflow: "hidden",
  },
  completeFill: {
    backgroundColor: GREEN,
    borderRadius: 6,
    height: 8,
    width: "100%",
  },
  passengerCard: {
    backgroundColor: "#FFF6E8",
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 12,
  },
  passengerHead: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  passengerTitleRow: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: 8,
  },
  peopleIcon: {
    alignItems: "center",
    backgroundColor: "#FFE7C2",
    borderRadius: 18,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  passengerTitles: {
    flex: 1,
  },
  passengerTitle: {
    color: "#2A2A2A",
    fontFamily: "Montserrat_700Bold",
    fontSize: 14,
  },
  passengerSub: {
    color: "#9AA0A6",
    fontFamily: "Montserrat_400Regular",
    fontSize: 11,
    marginTop: 1,
  },
  passengerActions: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  yellowAdd: {
    backgroundColor: "#F5C451",
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  yellowAddText: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_700Bold",
    fontSize: 14,
  },
  personRow: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  personAvatar: {
    alignItems: "center",
    backgroundColor: "#FFE8C2",
    borderRadius: 16,
    height: 32,
    justifyContent: "center",
    width: 32,
  },
  personCopy: {
    flex: 1,
  },
  personName: {
    color: "#3A3A3A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
  },
  personMeta: {
    alignItems: "center",
    flexDirection: "row",
    gap: 4,
    marginTop: 2,
  },
  personMetaText: {
    color: "#8E8E8E",
    fontFamily: "Montserrat_400Regular",
    fontSize: 11,
  },
  tiles: {
    flexDirection: "row",
    gap: 10,
    marginHorizontal: 16,
    marginTop: 18,
  },
  tile: {
    alignItems: "center",
    borderRadius: 16,
    flex: 1,
    gap: 8,
    justifyContent: "center",
    minHeight: 108,
    paddingHorizontal: 6,
    paddingVertical: 14,
  },
  tileBlue: {
    backgroundColor: "#E7F3FF",
  },
  tileGreen: {
    backgroundColor: "#E5F8EC",
  },
  tilePink: {
    backgroundColor: "#FFF0F2",
  },
  tileText: {
    color: "#3A3A3A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 13,
    textAlign: "center",
  },
  toggle: {
    alignItems: "center",
    backgroundColor: "#D0D5DD",
    borderRadius: 16,
    flexDirection: "row",
    gap: 4,
    height: 30,
    justifyContent: "space-between",
    paddingHorizontal: 4,
    width: 58,
  },
  toggleOn: {
    backgroundColor: "#2F7CF6",
  },
  knob: {
    backgroundColor: "#FFFFFF",
    borderRadius: 11,
    height: 22,
    width: 22,
  },
  toggleOnText: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_700Bold",
    fontSize: 11,
    marginLeft: 4,
  },
  toggleOffText: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_700Bold",
    fontSize: 11,
    marginRight: 2,
  },
});
