import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";

const TAGS = [
  { id: "arts", label: "Arts" },
  { id: "nature", label: "Nature" },
  { id: "fitness", label: "Fitness" },
  { id: "social", label: "Social" },
  { id: "learning", label: "Learning" },
  { id: "cooking", label: "Cooking" },
  { id: "music", label: "Music" },
  { id: "tech", label: "Tech Help" },
];

export default function CreateCircleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, createCircle } = useApp();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState("social");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [isVirtual, setIsVirtual] = useState(false);
  const [maxParticipants, setMaxParticipants] = useState(8);
  const [volunteerMinimum, setVolunteerMinimum] = useState(0);
  const [isGroupSession, setIsGroupSession] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const validate = () => {
    if (!title.trim()) { Alert.alert("Missing title", "Please give your Circle a title."); return false; }
    if (!description.trim()) { Alert.alert("Missing description", "Add a short description."); return false; }
    if (!date.trim()) { Alert.alert("Missing date", "Enter a date for this Circle."); return false; }
    if (!time.trim()) { Alert.alert("Missing time", "Enter a start time."); return false; }
    if (!isVirtual && !location.trim()) { Alert.alert("Missing location", "Add a location or enable Virtual."); return false; }
    return true;
  };

  const handleCreatePress = () => {
    if (!validate()) return;
    setShowConfirm(true);
  };

  const confirmCreate = () => {
    setShowConfirm(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    createCircle({
      title: title.trim(),
      description: description.trim(),
      activityType: TAGS.find((t) => t.id === tag)?.label ?? tag,
      tag,
      date,
      time,
      location: isVirtual ? "Virtual" : location.trim(),
      isVirtual,
      maxParticipants,
      volunteerMinimum,
      hostId: user?.id ?? "me",
      hostName: user?.name ?? "You",
      hostRole: user?.role ?? "senior",
      isGroupSession,
    });
    Alert.alert(
      "Circle Created!",
      `"${title}" has been created. You've been added as the host.`,
      [{ text: "View Schedule", onPress: () => router.replace("/(tabs)/schedule") }],
    );
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Ionicons name="chevron-back" size={26} color={colors.foreground} />
          <Text style={[styles.backLabel, { color: colors.foreground }]}>Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Create a Circle</Text>
        <View style={{ width: 80 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.form, { paddingBottom: bottomPad + 100 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Field label="Title *" colors={colors}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            placeholder="e.g. Morning Watercolor Session"
            placeholderTextColor={colors.mutedForeground}
          />
        </Field>

        <Field label="Description *" colors={colors}>
          <TextInput
            value={description}
            onChangeText={setDescription}
            style={[styles.input, styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            placeholder="Describe what you'll do, who it's for, and what to bring."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </Field>

        <Field label="Activity Type" colors={colors}>
          <View style={styles.tagGrid}>
            {TAGS.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setTag(t.id);
                }}
                style={[
                  styles.tagChip,
                  { backgroundColor: tag === t.id ? colors.primary : colors.card, borderColor: tag === t.id ? colors.primary : colors.border },
                ]}
                accessibilityRole="radio"
                accessibilityState={{ selected: tag === t.id }}
              >
                <Text style={[styles.tagChipText, { color: tag === t.id ? colors.primaryForeground : colors.foreground }]}>
                  {t.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Field>

        <Field label="Date *" colors={colors}>
          <TextInput
            value={date}
            onChangeText={setDate}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            placeholder="YYYY-MM-DD (e.g. 2026-05-10)"
            placeholderTextColor={colors.mutedForeground}
          />
        </Field>

        <Field label="Start Time *" colors={colors}>
          <TextInput
            value={time}
            onChangeText={setTime}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
            placeholder="e.g. 10:00 AM"
            placeholderTextColor={colors.mutedForeground}
          />
        </Field>

        <Field label="Format" colors={colors}>
          <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.toggleLabel, { color: colors.foreground }]}>
              {isVirtual ? "Virtual (Video Call)" : "In-Person"}
            </Text>
            <Switch
              value={isVirtual}
              onValueChange={setIsVirtual}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.card}
            />
          </View>
        </Field>

        {!isVirtual && (
          <Field label="Location *" colors={colors}>
            <TextInput
              value={location}
              onChangeText={setLocation}
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
              placeholder="e.g. Maple Community Center, Room 3"
              placeholderTextColor={colors.mutedForeground}
            />
          </Field>
        )}

        <Field label="Session Type" colors={colors}>
          <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.toggleLabel, { color: colors.foreground }]}>
              {isGroupSession ? "Group Session" : "1-on-1 Session"}
            </Text>
            <Switch
              value={isGroupSession}
              onValueChange={(v) => {
                setIsGroupSession(v);
                if (!v) setMaxParticipants(1);
                else setMaxParticipants(8);
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.card}
            />
          </View>
        </Field>

        {isGroupSession && (
          <Field label="Max Participants" colors={colors}>
            <CounterField
              value={maxParticipants}
              min={2}
              max={50}
              onChange={setMaxParticipants}
              colors={colors}
            />
          </Field>
        )}

        {/* Volunteer Minimum */}
        <Field label="How many student volunteers do you need?" colors={colors}>
          <CounterField
            value={volunteerMinimum}
            min={0}
            max={20}
            onChange={setVolunteerMinimum}
            colors={colors}
          />
          <Text style={[styles.helperText, { color: colors.mutedForeground }]}>
            Set to 0 if this is a senior-only Circle or if any number of students is welcome
          </Text>
        </Field>
      </ScrollView>

      <View style={[styles.actionBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPad + 16 }]}>
        <Pressable
          onPress={handleCreatePress}
          style={({ pressed }) => [styles.createBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel="Create Circle"
        >
          <Text style={[styles.createBtnText, { color: colors.primaryForeground }]}>Create Circle</Text>
        </Pressable>
      </View>

      {/* Confirmation Modal */}
      <Modal visible={showConfirm} transparent animationType="fade" onRequestClose={() => setShowConfirm(false)}>
        <View style={styles.overlay}>
          <View style={[styles.confirmCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.confirmTitle, { color: colors.foreground }]}>Create this Circle?</Text>
            <Text style={[styles.confirmMsg, { color: colors.mutedForeground }]}>
              {`"${title}" — ${date} at ${time}. You'll be listed as the host.`}
            </Text>
            <Pressable
              onPress={confirmCreate}
              style={({ pressed }) => [styles.confirmBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="Yes, create Circle"
            >
              <Text style={[styles.confirmBtnText, { color: colors.primaryForeground }]}>Yes, create Circle</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowConfirm(false)}
              style={({ pressed }) => [styles.confirmBtn, { backgroundColor: colors.muted, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button"
              accessibilityLabel="No, go back and edit"
            >
              <Text style={[styles.confirmBtnText, { color: colors.foreground }]}>No, go back and edit</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function CounterField({
  value,
  min,
  max,
  onChange,
  colors,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  colors: any;
}) {
  const decrement = () => {
    if (value > min) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(value - 1);
    }
  };
  const increment = () => {
    if (value < max) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onChange(value + 1);
    }
  };

  return (
    <View style={[styles.counter, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Pressable
        onPress={decrement}
        style={[styles.counterBtn, { backgroundColor: value <= min ? colors.muted : colors.secondary }]}
        disabled={value <= min}
        accessibilityLabel="Decrease"
        accessibilityRole="button"
      >
        <Ionicons name="remove" size={24} color={value <= min ? colors.mutedForeground : colors.foreground} />
      </Pressable>
      <Text style={[styles.counterValue, { color: colors.foreground }]}>{value}</Text>
      <Pressable
        onPress={increment}
        style={[styles.counterBtn, { backgroundColor: value >= max ? colors.muted : colors.secondary }]}
        disabled={value >= max}
        accessibilityLabel="Increase"
        accessibilityRole="button"
      >
        <Ionicons name="add" size={24} color={value >= max ? colors.mutedForeground : colors.foreground} />
      </Pressable>
    </View>
  );
}

function Field({ label, children, colors }: { label: string; children: React.ReactNode; colors: any }) {
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.foreground }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 48,
    minWidth: 80,
  },
  backLabel: { fontSize: 17, fontWeight: "600" },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  form: { paddingHorizontal: 22, paddingTop: 20, gap: 4 },
  field: { marginBottom: 18 },
  fieldLabel: { fontSize: 17, fontWeight: "600", marginBottom: 8, lineHeight: 24 },
  input: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    minHeight: 56,
  },
  textArea: { minHeight: 110 },
  tagGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tagChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5 },
  tagChipText: { fontSize: 15, fontWeight: "600" },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    minHeight: 56,
  },
  toggleLabel: { fontSize: 17, fontWeight: "500" },
  counter: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1.5,
    overflow: "hidden",
    minHeight: 60,
  },
  counterBtn: {
    width: 64,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  counterValue: {
    flex: 1,
    textAlign: "center",
    fontSize: 26,
    fontWeight: "700",
  },
  helperText: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    fontStyle: "italic",
  },
  actionBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  createBtn: { minHeight: 62, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  createBtnText: { fontSize: 20, fontWeight: "700" },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },
  confirmCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 28,
    width: "100%",
    gap: 14,
  },
  confirmTitle: { fontSize: 22, fontWeight: "800" },
  confirmMsg: { fontSize: 17, lineHeight: 26 },
  confirmBtn: { minHeight: 60, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  confirmBtnText: { fontSize: 18, fontWeight: "700" },
});
