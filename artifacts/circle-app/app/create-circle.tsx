import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useRef, useState } from "react";
import {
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
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp, LANGUAGES } from "@/contexts/AppContext";
import { useFontScale } from "@/contexts/FontSizeContext";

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
  const fs = useFontScale();
  const { user, createCircle, circles } = useApp();
  const { source } = useLocalSearchParams<{ source?: string }>();

  // Determine tab from source param — friends source → casual, anything else → volunteer circle
  const isForFriends = source === "friends";
  const needsVolunteers = !isForFriends;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState("social");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(60);
  const [language, setLanguage] = useState("English");
  const [location, setLocation] = useState("");
  const [isVirtual, setIsVirtual] = useState(false);
  const [maxParticipants, setMaxParticipants] = useState(8);
  const [volunteerMinimum, setVolunteerMinimum] = useState(2);
  const [isGroupSession, setIsGroupSession] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);

  // Success state
  const [createdTitle, setCreatedTitle] = useState("");
  const [createdId, setCreatedId] = useState<string | null>(null);
  const creatingRef = useRef(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const validate = () => {
    if (!title.trim()) { Alert.alert("Missing title", "Please give your Circle a title."); return false; }
    if (!description.trim()) { Alert.alert("Missing description", "Add a short description."); return false; }
    if (!date.trim()) { Alert.alert("Missing date", "Enter a date for this Circle. Format: YYYY-MM-DD"); return false; }
    if (!time.trim()) { Alert.alert("Missing time", "Enter a start time. e.g. 10:00 AM"); return false; }
    if (!isVirtual && !location.trim()) { Alert.alert("Missing location", "Add a location or enable Virtual."); return false; }
    return true;
  };

  const handleCreatePress = () => {
    if (!validate()) return;
    setShowConfirm(true);
  };

  const confirmCreate = () => {
    if (creatingRef.current) return;
    creatingRef.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowConfirm(false);

    const circleTitle = title.trim();
    const newId = `c_${Date.now()}`;

    createCircle({
      title: circleTitle,
      description: description.trim(),
      activityType: TAGS.find((t) => t.id === tag)?.label ?? tag,
      tag,
      date: date.trim(),
      time: time.trim(),
      duration,
      language,
      location: isVirtual ? "Virtual (Video Call)" : location.trim(),
      isVirtual,
      needsVolunteers,
      maxParticipants,
      volunteerMinimum: needsVolunteers ? volunteerMinimum : 0,
      hostId: user?.id ?? "me",
      hostName: user?.name ?? "You",
      hostRole: user?.role ?? "senior",
      isGroupSession,
    });

    // Show success screen using the title we saved
    setCreatedTitle(circleTitle);
    // Find the newly created circle by scanning after a tick
    setTimeout(() => {
      creatingRef.current = false;
      setCreatedId(newId);
    }, 50);
  };

  // ── Success Screen ────────────────────────────────────────────
  if (createdId !== null || createdTitle) {
    // Find the actual created circle from state (newest c_ ID)
    const allIds = circles.map((c) => c.id);
    const newest = allIds.filter((id) => id.startsWith("c_")).sort().reverse()[0];
    const actualId = newest ?? createdId;

    return (
      <View style={[styles.successRoot, { backgroundColor: colors.background }]}>
        <View style={[styles.successCard, { backgroundColor: colors.card, borderColor: colors.primary + "44" }]}>
          <View style={[styles.successIcon, { backgroundColor: colors.success }]}>
            <Ionicons name="checkmark" size={44} color="#fff" />
          </View>
          <Text style={[styles.successTitle, { color: colors.foreground, fontSize: 28 * fs }]}>
            Your Circle is live!
          </Text>
          <Text style={[styles.successSub, { color: colors.mutedForeground, fontSize: 17 * fs }]}>
            {`"${createdTitle || title.trim()}" is now published. Others can see it and join.`}
          </Text>
          <View style={[styles.successDetail, { backgroundColor: colors.secondary }]}>
            <Ionicons name={needsVolunteers ? "star-outline" : "people-outline"} size={18} color={colors.primary} />
            <Text style={[styles.successDetailText, { color: colors.foreground, fontSize: 15 * fs }]}>
              {needsVolunteers
                ? "Appears in the Circles tab — students can sign up to volunteer"
                : "Appears in the Friends tab — a casual social gathering"}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              if (actualId) {
                router.replace({ pathname: "/circle/[id]", params: { id: actualId } } as any);
              } else {
                router.replace("/(tabs)/my-circles");
              }
            }}
            style={({ pressed }) => [styles.successBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="View my Circle"
          >
            <Text style={[styles.successBtnText, { color: colors.primaryForeground, fontSize: 19 * fs }]}>View my Circle</Text>
          </Pressable>
          <Pressable
            onPress={() => router.replace("/(tabs)")}
            style={({ pressed }) => [styles.successBtnSecondary, { borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
            accessibilityRole="button"
            accessibilityLabel="Back to Home"
          >
            <Text style={[styles.successBtnSecText, { color: colors.foreground, fontSize: 17 * fs }]}>Back to Home</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back" accessibilityRole="button">
          <Ionicons name="chevron-back" size={26} color={colors.foreground} />
          <Text style={[styles.backLabel, { color: colors.foreground, fontSize: 17 * fs }]}>Back</Text>
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground, fontSize: 20 * fs }]}>
          {isForFriends ? "Create a Gathering" : "Create a Circle"}
        </Text>
        <View style={{ width: 80 }} />
      </View>

      {/* Source label */}
      <View style={[styles.sourceBanner, { backgroundColor: isForFriends ? "#F2A96A22" : colors.primary + "12", borderBottomColor: colors.border }]}>
        <Ionicons
          name={isForFriends ? "people-outline" : "star-outline"}
          size={16}
          color={isForFriends ? "#F2A96A" : colors.primary}
        />
        <Text style={[styles.sourceBannerText, { color: isForFriends ? "#F2A96A" : colors.primary, fontSize: 14 * fs }]}>
          {isForFriends
            ? "Casual gathering — no volunteer support, appears in Friends tab"
            : "Volunteer-supported activity — appears in the Circles tab"}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.form, { paddingBottom: bottomPad + 100 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Field label="Title *" colors={colors} fs={fs}>
          <TextInput
            value={title} onChangeText={setTitle}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontSize: 17 * fs }]}
            placeholder="e.g. Morning Watercolor Session"
            placeholderTextColor={colors.mutedForeground}
          />
        </Field>

        <Field label="Description *" colors={colors} fs={fs}>
          <TextInput
            value={description} onChangeText={setDescription}
            style={[styles.input, styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontSize: 16 * fs }]}
            placeholder="Describe what you'll do, who it's for, and what to bring."
            placeholderTextColor={colors.mutedForeground}
            multiline numberOfLines={4} textAlignVertical="top"
          />
        </Field>

        <Field label="Activity Type" colors={colors} fs={fs}>
          <View style={styles.tagGrid}>
            {TAGS.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setTag(t.id); }}
                style={[styles.tagChip, { backgroundColor: tag === t.id ? colors.primary : colors.card, borderColor: tag === t.id ? colors.primary : colors.border }]}
                accessibilityRole="radio" accessibilityState={{ selected: tag === t.id }}
              >
                <Text style={[styles.tagChipText, { color: tag === t.id ? colors.primaryForeground : colors.foreground, fontSize: 15 * fs }]}>{t.label}</Text>
              </Pressable>
            ))}
          </View>
        </Field>

        <Field label="Date *" colors={colors} fs={fs}>
          <TextInput
            value={date} onChangeText={setDate}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontSize: 17 * fs }]}
            placeholder="YYYY-MM-DD  (e.g. 2026-05-10)"
            placeholderTextColor={colors.mutedForeground}
          />
        </Field>

        <Field label="Start Time *" colors={colors} fs={fs}>
          <TextInput
            value={time} onChangeText={setTime}
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontSize: 17 * fs }]}
            placeholder="e.g. 10:00 AM"
            placeholderTextColor={colors.mutedForeground}
          />
        </Field>

        <Field label="Duration (minutes)" colors={colors} fs={fs}>
          <CounterField value={duration} min={15} max={240} step={15} onChange={setDuration} colors={colors} />
          <Text style={[styles.helperText, { color: colors.mutedForeground, fontSize: 14 * fs }]}>Session length — used to calculate volunteer hours</Text>
        </Field>

        <Field label="Primary Language" colors={colors} fs={fs}>
          <View style={styles.tagGrid}>
            {LANGUAGES.filter((l) => l !== "Other").map((l) => (
              <Pressable
                key={l}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setLanguage(l); }}
                style={[styles.tagChip, { backgroundColor: language === l ? colors.primary : colors.card, borderColor: language === l ? colors.primary : colors.border }]}
                accessibilityRole="radio" accessibilityState={{ selected: language === l }}
              >
                <Text style={[styles.tagChipText, { color: language === l ? colors.primaryForeground : colors.foreground, fontSize: 14 * fs }]}>{l}</Text>
              </Pressable>
            ))}
          </View>
        </Field>

        <Field label="Format" colors={colors} fs={fs}>
          <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.toggleLabel, { color: colors.foreground, fontSize: 17 * fs }]}>{isVirtual ? "Virtual (Video Call)" : "In-Person"}</Text>
            <Switch value={isVirtual} onValueChange={setIsVirtual} trackColor={{ false: colors.border, true: colors.primary }} thumbColor={colors.card} />
          </View>
        </Field>

        {!isVirtual && (
          <Field label="Location *" colors={colors} fs={fs}>
            <TextInput
              value={location} onChangeText={setLocation}
              style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground, fontSize: 17 * fs }]}
              placeholder="e.g. Maple Community Center, Room 3"
              placeholderTextColor={colors.mutedForeground}
            />
          </Field>
        )}

        <Field label="Session Type" colors={colors} fs={fs}>
          <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.toggleLabel, { color: colors.foreground, fontSize: 17 * fs }]}>{isGroupSession ? "Group Session" : "1-on-1 Session"}</Text>
            <Switch
              value={isGroupSession}
              onValueChange={(v) => { setIsGroupSession(v); if (!v) setMaxParticipants(1); else setMaxParticipants(8); }}
              trackColor={{ false: colors.border, true: colors.primary }} thumbColor={colors.card}
            />
          </View>
        </Field>

        {isGroupSession && (
          <Field label="Max Participants" colors={colors} fs={fs}>
            <CounterField value={maxParticipants} min={2} max={50} step={1} onChange={setMaxParticipants} colors={colors} />
          </Field>
        )}

        {needsVolunteers && (
          <Field label="Student volunteers needed" colors={colors} fs={fs}>
            <CounterField value={volunteerMinimum} min={1} max={20} step={1} onChange={setVolunteerMinimum} colors={colors} />
            <Text style={[styles.helperText, { color: colors.mutedForeground, fontSize: 14 * fs }]}>
              Minimum number of student volunteers required
            </Text>
          </Field>
        )}
      </ScrollView>

      <View style={[styles.actionBar, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: bottomPad + 16 }]}>
        <Pressable
          onPress={handleCreatePress}
          style={({ pressed }) => [styles.createBtn, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}
          accessibilityRole="button" accessibilityLabel="Create Circle"
        >
          <Text style={[styles.createBtnText, { color: colors.primaryForeground, fontSize: 20 * fs }]}>
            {isForFriends ? "Create Gathering" : "Create Circle"}
          </Text>
        </Pressable>
      </View>

      {/* Confirm modal */}
      <Modal visible={showConfirm} transparent animationType="fade" onRequestClose={() => setShowConfirm(false)}>
        <View style={styles.overlay}>
          <View style={[styles.confirmCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.confirmTitle, { color: colors.foreground, fontSize: 22 * fs }]}>Create this Circle?</Text>
            <Text style={[styles.confirmMsg, { color: colors.mutedForeground, fontSize: 17 * fs }]}>
              {`"${title}" on ${date} at ${time}.`}
              {needsVolunteers ? "\n\nWill appear in the Circles tab." : "\n\nWill appear in the Friends tab."}
            </Text>
            <Pressable
              onPress={confirmCreate}
              style={[styles.confirmBtn, { backgroundColor: colors.primary }]}
              accessibilityRole="button" accessibilityLabel="Yes, create Circle"
            >
              <Text style={[styles.confirmBtnText, { color: colors.primaryForeground, fontSize: 18 * fs }]}>Yes, create it</Text>
            </Pressable>
            <Pressable
              onPress={() => setShowConfirm(false)}
              style={({ pressed }) => [styles.confirmBtn, { backgroundColor: colors.muted, opacity: pressed ? 0.85 : 1 }]}
              accessibilityRole="button" accessibilityLabel="Go back and edit"
            >
              <Text style={[styles.confirmBtnText, { color: colors.foreground, fontSize: 18 * fs }]}>Go back and edit</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function CounterField({ value, min, max, step = 1, onChange, colors }: {
  value: number; min: number; max: number; step?: number;
  onChange: (v: number) => void; colors: any;
}) {
  return (
    <View style={[styles.counter, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Pressable
        onPress={() => { if (value > min) { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onChange(value - step); } }}
        style={[styles.counterBtn, { backgroundColor: value <= min ? colors.muted : colors.secondary }]}
        disabled={value <= min} accessibilityLabel="Decrease" accessibilityRole="button"
      >
        <Ionicons name="remove" size={24} color={value <= min ? colors.mutedForeground : colors.foreground} />
      </Pressable>
      <Text style={[styles.counterValue, { color: colors.foreground }]}>{value}</Text>
      <Pressable
        onPress={() => { if (value < max) { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onChange(value + step); } }}
        style={[styles.counterBtn, { backgroundColor: value >= max ? colors.muted : colors.secondary }]}
        disabled={value >= max} accessibilityLabel="Increase" accessibilityRole="button"
      >
        <Ionicons name="add" size={24} color={value >= max ? colors.mutedForeground : colors.foreground} />
      </Pressable>
    </View>
  );
}

function Field({ label, children, colors, fs }: { label: string; children: React.ReactNode; colors: any; fs: number }) {
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.foreground, fontSize: 17 * fs }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  successRoot: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  successCard: { width: "100%", borderRadius: 28, borderWidth: 1.5, padding: 30, alignItems: "center", gap: 16 },
  successIcon: { width: 88, height: 88, borderRadius: 44, alignItems: "center", justifyContent: "center" },
  successTitle: { fontWeight: "800", textAlign: "center" },
  successSub: { textAlign: "center", lineHeight: 26 },
  successDetail: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 16, borderRadius: 16, width: "100%" },
  successDetailText: { flex: 1, lineHeight: 22 },
  successBtn: { width: "100%", minHeight: 62, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  successBtnText: { fontWeight: "700" },
  successBtnSecondary: { width: "100%", minHeight: 56, borderRadius: 18, alignItems: "center", justifyContent: "center", borderWidth: 1.5 },
  successBtnSecText: { fontWeight: "600" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 14, paddingBottom: 14, borderBottomWidth: 1 },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 48, minWidth: 80 },
  backLabel: { fontWeight: "600" },
  headerTitle: { fontWeight: "700" },
  sourceBanner: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 18, paddingVertical: 10, borderBottomWidth: 1 },
  sourceBannerText: { flex: 1, fontWeight: "600", lineHeight: 20 },
  form: { paddingHorizontal: 22, paddingTop: 20, gap: 4 },
  field: { marginBottom: 18 },
  fieldLabel: { fontWeight: "600", marginBottom: 8, lineHeight: 24 },
  input: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, minHeight: 56 },
  textArea: { minHeight: 110 },
  tagGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tagChip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, borderWidth: 1.5 },
  tagChipText: { fontWeight: "600" },
  toggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderRadius: 14, borderWidth: 1.5, minHeight: 56 },
  toggleLabel: { fontWeight: "500" },
  counter: { flexDirection: "row", alignItems: "center", borderRadius: 16, borderWidth: 1.5, overflow: "hidden", minHeight: 60 },
  counterBtn: { width: 64, height: 60, alignItems: "center", justifyContent: "center" },
  counterValue: { flex: 1, textAlign: "center", fontSize: 26, fontWeight: "700" },
  helperText: { lineHeight: 20, marginTop: 8, fontStyle: "italic" },
  actionBar: { position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1 },
  createBtn: { minHeight: 62, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  createBtnText: { fontWeight: "700" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", alignItems: "center", justifyContent: "center", padding: 28 },
  confirmCard: { borderRadius: 24, borderWidth: 1, padding: 28, width: "100%", gap: 14 },
  confirmTitle: { fontWeight: "800" },
  confirmMsg: { lineHeight: 26 },
  confirmBtn: { minHeight: 60, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  confirmBtnText: { fontWeight: "700" },
});
