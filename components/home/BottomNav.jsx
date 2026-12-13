import { MenuDrawer } from "@/components/home/MenuDrawer";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export function BottomNav({ items, active = "Home" }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = items.map((item) => ({
    ...item,
    active: item.label === active,
  }));

  const handleNavPress = (item) => {
    if (item.label === "Menu") {
      setMenuOpen(true);
      return;
    }
    if (item.label === active) return;
    if (item.label === "Home") {
      router.navigate("/");
      return;
    }
    if (item.label === "My Bookings") {
      router.push("/my-bookings");
      return;
    }
    if (item.label === "You") {
      router.push("/you");
    }
  };

  return (
    <View style={styles.nav}>
      {navItems.map((item) => (
        <Pressable
          key={item.label}
          style={styles.navItem}
          onPress={() => handleNavPress(item)}
        >
          <MaterialCommunityIcons
            name={item.icon}
            color={item.active ? "#FFFFFF" : "rgba(255,255,255,0.5)"}
            size={27}
          />
          <Text style={[styles.navLabel, item.active && styles.navLabelActive]}>
            {item.label}
          </Text>
          <View style={[styles.activeMark, item.active && styles.activeMarkOn]} />
        </Pressable>
      ))}
      {/* <View style={styles.homeIndicator} /> */}
      <MenuDrawer onClose={() => setMenuOpen(false)} visible={menuOpen} />
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    alignItems: "center",
    backgroundColor: "#066DEE",
    bottom: 0,
    flexDirection: "row",
    height: 92,
    justifyContent: "space-around",
    left: 0,
    paddingBottom: 18,
    paddingTop: 8,
    position: "absolute",
    right: 0,
  },
  navItem: {
    alignItems: "center",
    flex: 1,
    gap: 2,
  },
  navLabel: {
    color: "rgba(255,255,255,0.5)",
    fontFamily: "Montserrat_400Regular",
    fontSize: 11,
  },
  navLabelActive: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_500Medium",
  },
  activeMark: {
    backgroundColor: "transparent",
    borderRadius: 2,
    height: 3,
    marginTop: 4,
    width: 36,
  },
  activeMarkOn: {
    backgroundColor: "#FFFFFF",
  },
  homeIndicator: {
    backgroundColor: "rgba(255,255,255,0.45)",
    borderRadius: 3,
    bottom: 6,
    height: 5,
    position: "absolute",
    width: 150,
  },
});
