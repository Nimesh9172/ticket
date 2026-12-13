import {
  BOOKING,
  getBookingDates,
  HEADER_BLUE,
  useBookingVersion,
} from "@/constants/ticket";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

const PAGE_BG = "#FFFFFF";
const CARD_BORDER = "#E6AE8C";
const ACTIVE_TAB = "#E8892C";
const MUTED = "#9AA0A6";

const TABS = [
  { id: "upcoming", label: "Upcoming", icon: "ticket" },
  { id: "completed", label: "Completed", icon: "ticket-confirmation-outline" },
  { id: "cancelled", label: "Cancelled", icon: "ticket-outline" },
  { id: "all", label: "All", icon: "cards-outline" },
];

const HEADINGS = {
  upcoming: "Upcoming (1)",
  completed: "Completed (0)",
  cancelled: "Cancelled (0)",
  all: "All (1)",
};

export default function MyBookings() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState("upcoming");
  const bookingVersion = useBookingVersion();
  const listDate = useMemo(
    () => getBookingDates().listDate,
    [bookingVersion],
  );
  const showTicket = tab === "upcoming" || tab === "all";

  const handleBackPress = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/");
  };

  const openTicket = () => {
    router.push("/booking-details");
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar style="light" backgroundColor={HEADER_BLUE} />
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Pressable onPress={handleBackPress} style={styles.backButton}>
              <MaterialCommunityIcons
                name="arrow-left"
                color="#FFFFFF"
                size={22}
              />
            </Pressable>
            <Text style={styles.headerTitle}>My Bookings</Text>
          </View>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons
              name="sort-ascending"
              color="#FFFFFF"
              size={26}
              style={styles.sortIcon}
            />
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>{HEADINGS[tab]}</Text>
          <View style={styles.refresh}>
            <MaterialCommunityIcons name="sync" color="#3A3A3A" size={20} />
          </View>
        </View>

        <ScrollView
          bounces={false}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {showTicket ? (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.topRow}>
                  <View style={styles.chip}>
                    <Text style={styles.chipText}>{BOOKING.kind}</Text>
                  </View>
                  <Text style={styles.utsLabel}>
                    UTS: <Text style={styles.utsText}>{BOOKING.seasonId}</Text>
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.metaCol}>
                    <Text style={styles.metaLabel}>Ticket Type</Text>
                    <Text style={styles.metaValue}>{BOOKING.ticketType}</Text>
                  </View>
                  <View style={styles.metaColRight}>
                    <Text style={[styles.metaLabel, styles.textRight]}>
                      Booking Date
                    </Text>
                    <Text style={[styles.metaValue, styles.textRight]}>
                      {listDate}
                    </Text>
                  </View>
                </View>

                <View style={styles.routeRow}>
                  <Text style={styles.station}>{BOOKING.source}</Text>
                  <Text style={styles.distance}>{BOOKING.distanceRoute}</Text>
                  <Text style={[styles.station, styles.textRight]}>
                    {BOOKING.destination}
                  </Text>
                </View>
              </View>

              <View style={styles.tearRow}>
                <View style={styles.tearLine} />
                <View style={styles.notchLeft} />
                <View style={styles.notchRight} />
              </View>

              <View style={styles.actions}>
                <Pressable
                  onPress={openTicket}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.bookAgain}>Book Again</Text>
                </Pressable>
                <View style={styles.actionDivider} />
                <Pressable
                  onPress={openTicket}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.viewDetails}>View Details</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </ScrollView>
      </View>

      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        {TABS.map((item) => {
          const active = tab === item.id;
          const color = active ? ACTIVE_TAB : MUTED;
          return (
            <Pressable
              key={item.id}
              onPress={() => setTab(item.id)}
              style={styles.tabItem}
            >
              <MaterialCommunityIcons color={color} name={item.icon} size={24} />
              <Text style={[styles.tabLabel, { color }]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: HEADER_BLUE,
    flex: 1,
  },
  header: {
    backgroundColor: HEADER_BLUE,
    paddingBottom: 20,
    paddingHorizontal: 14,
    paddingTop: 10,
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
    borderRadius: 24,
    borderWidth: 1.5,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_500Medium",
    fontSize: 20,
  },
  sortIcon: {
    transform: [{ scaleX: -1 }],
  },
  headerIcon: {
    alignItems: "center",
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  body: {
    backgroundColor: PAGE_BG,
    flex: 1,
  },
  sectionHead: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
  },
  sectionTitle: {
    color: "#C67B45",
    fontFamily: "Montserrat_500Medium",
    fontSize: 16,
  },
  refresh: {
    bottom: 0,
    justifyContent: "center",
    position: "absolute",
    right: 16,
    top: 0,
  },
  scrollContent: {
    paddingBottom: 24,
    paddingHorizontal: 16,
  },
  card: {
    backgroundColor: "#F5F5F5",
    borderColor: CARD_BORDER,
    borderRadius: 12,
    borderWidth: 1,
    overflow: "visible",
  },
  cardTop: {
    paddingBottom: 2,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  topRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  chip: {
    backgroundColor: "#EEDCF3",
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  chipText: {
    color: "#9A55B8",
    fontFamily: "Montserrat_700Bold",
    fontSize: 12,
  },
  utsLabel: {
    color: "#2A2A2A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 13,
  },
  utsText: {
    color: "#1A1A1A",
    fontFamily: "Montserrat_700Bold",
    fontSize: 13,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  metaCol: {
    flex: 1,
  },
  metaColRight: {
    alignItems: "flex-end",
    flex: 1,
  },
  metaLabel: {
    color: "#A3A3A3",
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
    includeFontPadding: false,
    marginBottom: 2,
  },
  metaValue: {
    color: "#1A1A1A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
    includeFontPadding: false,
  },
  textRight: {
    textAlign: "right",
  },
  routeRow: {
    alignItems: "center",
    flexDirection: "row",
    marginBottom: 4,
    marginTop: 12,
  },
  station: {
    color: "#2A2A2A",
    flex: 1,
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
  },
  distance: {
    color: "#A3A3A3",
    fontFamily: "Montserrat_400Regular",
    fontSize: 10,
  },
  tearRow: {
    height: 28,
    justifyContent: "center",
  },
  tearLine: {
    borderColor: "#D9D9D9",
    borderStyle: "dashed",
    borderTopWidth: 1,
    marginHorizontal: 18,
  },
  notchLeft: {
    backgroundColor: PAGE_BG,
    borderBottomRightRadius: 14,
    borderColor: CARD_BORDER,
    borderLeftWidth: 0,
    borderTopRightRadius: 14,
    borderWidth: 1,
    height: 28,
    left: -1,
    position: "absolute",
    top: -1,
    width: 14,
  },
  notchRight: {
    backgroundColor: PAGE_BG,
    borderBottomLeftRadius: 14,
    borderColor: CARD_BORDER,
    borderRightWidth: 0,
    borderTopLeftRadius: 14,
    borderWidth: 1,
    height: 28,
    position: "absolute",
    right: -1,
    top: -1,
    width: 14,
  },
  actions: {
    alignItems: "center",
    flexDirection: "row",
    paddingBottom: 12,
    paddingTop: 4,
  },
  actionBtn: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    paddingVertical: 8,
  },
  pressed: {
    opacity: 0.6,
  },
  actionDivider: {
    backgroundColor: "#9A9A9A",
    height: 18,
    width: 1,
  },
  bookAgain: {
    color: "#4A4A4A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 16,
  },
  viewDetails: {
    color: "#2B6CC4",
    fontFamily: "Montserrat_500Medium",
    fontSize: 16,
  },
  tabBar: {
    backgroundColor: "#F7F7F7",
    borderTopColor: "#E6E6E6",
    borderTopWidth: 1,
    flexDirection: "row",
    paddingTop: 8,
  },
  tabItem: {
    alignItems: "center",
    flex: 1,
    gap: 3,
  },
  tabLabel: {
    fontFamily: "Montserrat_500Medium",
    fontSize: 11,
  },
});
