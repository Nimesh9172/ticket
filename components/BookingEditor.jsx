import { BOOKING, HEADER_BLUE, updateBooking } from "@/constants/ticket";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const FIELDS = [
  { key: "seasonId", label: "Season Ticket" },
  { key: "source", label: "Source" },
  { key: "destination", label: "Destination" },
  { key: "distance", label: "Distance" },
  { key: "fare", label: "Fare" },
  { key: "passengerName", label: "Name" },
  { key: "idType", label: "ID Type" },
  { key: "idNumber", label: "ID Number" },
];

function draftFromBooking() {
  return {
    seasonId: BOOKING.seasonId,
    source: BOOKING.source,
    destination: BOOKING.destination,
    distance: BOOKING.distance,
    fare: BOOKING.fare,
    passengerName: BOOKING.passengerName,
    idType: BOOKING.idType,
    idNumber: BOOKING.idNumber,
  };
}

export function BookingEditor({ visible, onClose }) {
  const [draft, setDraft] = useState(draftFromBooking);

  useEffect(() => {
    if (visible) setDraft(draftFromBooking());
  }, [visible]);

  const save = () => {
    updateBooking(draft);
    onClose();
  };

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.backdrop}
      >
        <Pressable onPress={onClose} style={styles.dismiss} />
        <View style={styles.sheet}>
          <Text style={styles.title}>Update booking</Text>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {FIELDS.map((field) => (
              <View key={field.key} style={styles.field}>
                <Text style={styles.label}>{field.label}</Text>
                <TextInput
                  autoCapitalize={
                    field.key === "passengerName" || field.key === "idType"
                      ? "words"
                      : "characters"
                  }
                  autoCorrect={false}
                  onChangeText={(text) =>
                    setDraft((current) => ({ ...current, [field.key]: text }))
                  }
                  style={styles.input}
                  value={draft[field.key]}
                />
              </View>
            ))}
          </ScrollView>
          <View style={styles.actions}>
            <Pressable onPress={onClose} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable onPress={save} style={styles.saveBtn}>
              <Text style={styles.saveText}>Save</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: "rgba(0,0,0,0.45)",
    flex: 1,
    justifyContent: "flex-end",
  },
  dismiss: {
    flex: 1,
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "86%",
    paddingBottom: 24,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    color: "#1A1A1A",
    fontFamily: "Montserrat_700Bold",
    fontSize: 16,
    marginBottom: 12,
  },
  field: {
    marginBottom: 10,
  },
  label: {
    color: "#6E6764",
    fontFamily: "Montserrat_500Medium",
    fontSize: 12,
    marginBottom: 4,
  },
  input: {
    borderColor: "#E4E0DE",
    borderRadius: 8,
    borderWidth: 1,
    color: "#1A1A1A",
    fontFamily: "Montserrat_500Medium",
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  cancelBtn: {
    alignItems: "center",
    borderColor: "#D9D4D2",
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 12,
  },
  cancelText: {
    color: "#3A3330",
    fontFamily: "Montserrat_500Medium",
    fontSize: 14,
  },
  saveBtn: {
    alignItems: "center",
    backgroundColor: HEADER_BLUE,
    borderRadius: 8,
    flex: 1,
    paddingVertical: 12,
  },
  saveText: {
    color: "#FFFFFF",
    fontFamily: "Montserrat_700Bold",
    fontSize: 14,
  },
});
