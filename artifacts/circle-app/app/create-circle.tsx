import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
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
  const [maxParticipants, setMaxParticipants] = useState("8");
  const [isGroupSession, setIsGroupSession] = useState(true);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleCreate = () => {
    if (!title.trim()) { Alert.alert("Missing title", "Please give your Circle a title."); return; }
    if (!description.trim()) { Alert.alert("Missing description", "Add a short description."); return; }
    if (!date.trim()) { Alert.alert("Missing date", "Enter a date for this Circle."); return; }
    if (!time.trim()) { Alert.alert("Missing time", "Enter a start time."); return; }
    if (!isVirtual && !location.trim()) { Alert.alert("Missing location", "Add a location or enable Virtual."); return; }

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
      maxParticipants: parseInt(maxParticipants) || 8,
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
        <Pressable onPress={() => router.back()} style={styles.closeBtn} accessibilityLabel="Cancel">
          <Ionicons name="close" size={28} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Create a Circle</Text>
        <View style={{ width: 44 }} />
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
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setTag(t.id); }}
                style={[
                  styles.tagChip,
                  { backgroundColor: tag === t.id ? colors.primary : colors.card, borderColor: tag === t.id ? colors.primary : colors.border },
                ]}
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
                if (!v) setMaxParticipants("1");
                else setMaxParticipants("8");
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.card}
            />
          </View>
        </Field>

        {isGroupSession && (
          <Field label="Max Participants" colors={colors}>
            <TextInput
              value={maxParticipants}
              onChangeText={setMaxParticipants}
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground }]}
              keyboardType="number-pad"
              placeholder="8"
              placeholderTextColor={colors.mutedForeground}
            />
          </Field>
        )}
      </ScrollView>

      <View style={[styles.actionBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPad + 16 }]}>
        <Pressable
          onPress={handleCreate}
          style={({ pressed }) => [styles.createBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel="Create Circle"
        >
          <Text style={[styles.createBtnText, { color: colors.primaryForeground }]}>Create Circle</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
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
  closeBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 20, fontWeight: "700" },
  form: { paddingHorizontal: 22, paddingTop: 20, gap: 4 },
  field: { marginBottom: 18 },
  fieldLabel: { fontSize: 17, fontWeight: "600", marginBottom: 8 },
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
});
