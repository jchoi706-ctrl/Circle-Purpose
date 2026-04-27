import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/contexts/AppContext";
import { INTERESTS, LANGUAGES, UserRole } from "@/contexts/AppContext";
import { InterestTile } from "@/components/InterestTile";

type Step = "role" | "interests" | "availability" | "languages" | "profile" | "edu";

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useApp();

  const [step, setStep] = useState<Step>("role");
  const [role, setRole] = useState<UserRole>("senior");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [availability, setAvailability] = useState<string[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(["English"]);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [eduEmail, setEduEmail] = useState("");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const steps: Step[] = role === "student"
    ? ["role", "interests", "availability", "languages", "profile", "edu"]
    : ["role", "interests", "availability", "languages", "profile"];
  const stepIndex = steps.indexOf(step);
  const progress = (stepIndex + 1) / steps.length;

  const toggleInterest = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const toggleAvailability = (slot: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAvailability((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot],
    );
  };

  const toggleLanguage = (lang: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang],
    );
  };

  const nextStep = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (step === "role") { setStep("interests"); return; }
    if (step === "interests") {
      if (selectedInterests.length < 3) {
        Alert.alert("Pick a few more", "Select at least 3 interests to continue.");
        return;
      }
      setStep("availability");
      return;
    }
    if (step === "availability") {
      if (availability.length === 0) {
        Alert.alert("Set availability", "Choose at least one time slot.");
        return;
      }
      setStep("languages");
      return;
    }
    if (step === "languages") {
      if (selectedLanguages.length === 0) {
        Alert.alert("Select a language", "Please pick at least one language.");
        return;
      }
      setStep("profile");
      return;
    }
    if (step === "profile") {
      if (!name.trim()) {
        Alert.alert("Name required", "Please enter your name.");
        return;
      }
      if (role === "student") { setStep("edu"); return; }
      finish();
      return;
    }
    if (step === "edu") {
      if (!eduEmail.includes(".edu")) {
        Alert.alert("Invalid email", "Please enter a valid .edu email address.");
        return;
      }
      finish();
      return;
    }
  };

  const finish = async () => {
    await completeOnboarding({
      id: `user_${Date.now()}`,
      name: name.trim(),
      role,
      bio: bio.trim(),
      interests: selectedInterests,
      availability,
      languages: selectedLanguages,
      isStudent: role === "student",
      eduEmail: role === "student" ? eduEmail : undefined,
      verified: role === "student",
      joinedCircles: [],
      attendedCircles: [],
      attendancePromptsSeen: [],
      tooltipsSeen: [],
      lastSeenMessages: {},
      dismissedRecommendations: [],
      credentials: [],
      receivedReviews: [],
      seniorConfirmationsGiven: {},
      fontSizeLevel: "default",
    });
    router.replace("/(tabs)");
  };

  const goBack = () => {
    if (stepIndex === 0) return;
    setStep(steps[stepIndex - 1]);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: topPad + 20,
            paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 20,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Progress bar + back */}
        <View style={styles.progressWrap}>
          {stepIndex > 0 && (
            <Pressable onPress={goBack} style={styles.backBtn} accessibilityLabel="Go back" accessibilityRole="button">
              <Ionicons name="chevron-back" size={28} color={colors.foreground} />
              <Text style={[styles.backLabel, { color: colors.foreground }]}>Back</Text>
            </Pressable>
          )}
          <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.progressFill,
                { backgroundColor: colors.primary, width: `${progress * 100}%` as any },
              ]}
            />
          </View>
        </View>

        {step === "role" && <RoleStep role={role} setRole={setRole} colors={colors} />}
        {step === "interests" && (
          <InterestsStep selected={selectedInterests} onToggle={toggleInterest} colors={colors} role={role} />
        )}
        {step === "availability" && (
          <AvailabilityStep selected={availability} onToggle={toggleAvailability} colors={colors} role={role} />
        )}
        {step === "languages" && (
          <LanguageStep selected={selectedLanguages} onToggle={toggleLanguage} colors={colors} role={role} />
        )}
        {step === "profile" && (
          <ProfileStep name={name} setName={setName} bio={bio} setBio={setBio} colors={colors} role={role} />
        )}
        {step === "edu" && (
          <EduStep email={eduEmail} setEmail={setEduEmail} colors={colors} />
        )}

        <Pressable
          onPress={nextStep}
          style={({ pressed }) => [
            styles.nextBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Continue"
        >
          <Text style={[styles.nextBtnText, { color: colors.primaryForeground }]}>
            {step === "profile" && role !== "student"
              ? "Create My Profile"
              : step === "edu"
              ? "Verify & Continue"
              : step === "profile" && role === "student"
              ? "Verify My Student Status"
              : "Continue"}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function RoleStep({ role, setRole, colors }: { role: UserRole; setRole: (r: UserRole) => void; colors: any }) {
  return (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>Welcome to Circle</Text>
      <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
        Circle connects seniors and students through shared activities. Who are you?
      </Text>
      <View style={styles.roleCards}>
        {(["senior", "student"] as UserRole[]).map((r) => (
          <Pressable
            key={r}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setRole(r);
            }}
            style={[
              styles.roleCard,
              {
                backgroundColor: role === r ? colors.primary : colors.card,
                borderColor: role === r ? colors.primary : colors.border,
              },
            ]}
            accessibilityRole="radio"
            accessibilityState={{ selected: role === r }}
          >
            <Ionicons
              name={r === "senior" ? "person" : "school"}
              size={40}
              color={role === r ? colors.primaryForeground : colors.primary}
            />
            <Text
              style={[
                styles.roleLabel,
                { color: role === r ? colors.primaryForeground : colors.foreground, textAlign: "center" },
              ]}
            >
              {r === "senior" ? "Senior" : "Student\nVolunteer"}
            </Text>
            <Text
              style={[
                styles.roleDesc,
                { color: role === r ? colors.primaryForeground + "cc" : colors.mutedForeground, textAlign: "center" },
              ]}
            >
              {r === "senior" ? "Join activities\nyou love" : "Share your time\nand skills"}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function InterestsStep({
  selected,
  onToggle,
  colors,
  role,
}: {
  selected: string[];
  onToggle: (id: string) => void;
  colors: any;
  role: UserRole;
}) {
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    if (!search.trim()) return INTERESTS;
    const q = search.toLowerCase();
    return INTERESTS.filter((i) => i.label.toLowerCase().includes(q));
  }, [search]);

  return (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>What do you enjoy?</Text>
      <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
        Pick anything that sounds interesting. You'll see Circles matching your choices.
      </Text>
      {role === "senior" && (
        <View style={[styles.reassureBox, { backgroundColor: colors.primary + "0e" }]}>
          <Ionicons name="heart-outline" size={16} color={colors.primary} />
          <Text style={[styles.reassureText, { color: colors.mutedForeground }]}>
            Pick whatever sounds interesting — even just a few. You can always add more later.
          </Text>
        </View>
      )}
      {/* Search bar */}
      <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="search-outline" size={18} color={colors.mutedForeground} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search hobbies…"
          placeholderTextColor={colors.mutedForeground}
          style={[styles.searchInput, { color: colors.foreground }]}
          returnKeyType="search"
          clearButtonMode="while-editing"
          accessibilityLabel="Search interests"
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")} accessibilityLabel="Clear search">
            <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>
      <View style={styles.tilesGrid}>
        {filtered.map((interest) => (
          <InterestTile
            key={interest.id}
            interest={interest}
            selected={selected.includes(interest.id)}
            onToggle={() => onToggle(interest.id)}
          />
        ))}
      </View>
      <Text style={[styles.counter, { color: colors.mutedForeground }]}>
        {selected.length} selected {selected.length < 3 ? `(need ${3 - selected.length} more)` : "— looking good!"}
      </Text>
    </View>
  );
}

function AvailabilityStep({
  selected,
  onToggle,
  colors,
  role,
}: {
  selected: string[];
  onToggle: (s: string) => void;
  colors: any;
  role: UserRole;
}) {
  const slots = [
    { id: "morning", label: "Morning", sub: "Before noon", icon: "sunny" },
    { id: "afternoon", label: "Afternoon", sub: "12pm – 5pm", icon: "partly-sunny" },
    { id: "evening", label: "Evening", sub: "After 5pm", icon: "moon" },
  ];
  return (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>When are you free?</Text>
      <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
        Tap all the times that work for you — you can always change this later.
      </Text>
      {role === "senior" && (
        <View style={[styles.reassureBox, { backgroundColor: colors.primary + "0e" }]}>
          <Ionicons name="time-outline" size={16} color={colors.primary} />
          <Text style={[styles.reassureText, { color: colors.mutedForeground }]}>
            When works for you? You can pick as many as you like, and update anytime.
          </Text>
        </View>
      )}
      <Text style={[styles.multiHint, { color: colors.mutedForeground }]}>
        You can tap more than one option
      </Text>
      <View style={styles.slotList}>
        {slots.map((s) => {
          const active = selected.includes(s.id);
          return (
            <Pressable
              key={s.id}
              onPress={() => onToggle(s.id)}
              style={[
                styles.slotCard,
                {
                  backgroundColor: active ? colors.primary : colors.card,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}
            >
              <View style={[styles.slotCheck, { borderColor: active ? colors.primaryForeground : colors.border, backgroundColor: active ? colors.primaryForeground : "transparent" }]}>
                {active && <Ionicons name="checkmark" size={16} color={colors.primary} />}
              </View>
              <Ionicons name={s.icon as any} size={28} color={active ? colors.primaryForeground : colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.slotLabel, { color: active ? colors.primaryForeground : colors.foreground }]}>
                  {s.label}
                </Text>
                <Text style={[styles.slotSub, { color: active ? colors.primaryForeground + "bb" : colors.mutedForeground }]}>
                  {s.sub}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ProfileStep({
  name,
  setName,
  bio,
  setBio,
  colors,
  role,
}: {
  name: string;
  setName: (s: string) => void;
  bio: string;
  setBio: (s: string) => void;
  colors: any;
  role: UserRole;
}) {
  return (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>Your Profile</Text>
      <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
        Tell us a little about yourself. Other Circle members will see this.
      </Text>
      {role === "senior" && (
        <View style={[styles.reassureBox, { backgroundColor: colors.primary + "0e" }]}>
          <Ionicons name="heart-outline" size={16} color={colors.primary} />
          <Text style={[styles.reassureText, { color: colors.mutedForeground }]}>
            Take your time — you can change anything later from your Profile page.
          </Text>
        </View>
      )}
      <View style={styles.form}>
        <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Your name *</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          style={[
            styles.input,
            { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
          ]}
          placeholder="e.g. Margaret"
          placeholderTextColor={colors.mutedForeground}
          returnKeyType="next"
          accessibilityLabel="Your name"
        />
        <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Short bio (optional)</Text>
        {role === "senior" && (
          <Text style={[styles.fieldHelper, { color: colors.mutedForeground }]}>
            Just a sentence or two is plenty. Whatever feels right.
          </Text>
        )}
        <TextInput
          value={bio}
          onChangeText={setBio}
          style={[
            styles.input,
            styles.bioInput,
            { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
          ]}
          placeholder={
            role === "senior"
              ? "e.g. Retired teacher, love gardening and puzzles"
              : "e.g. Nursing student who loves board games"
          }
          placeholderTextColor={colors.mutedForeground}
          multiline
          numberOfLines={3}
          accessibilityLabel="Short bio"
        />
        {role === "senior" && (
          <Text style={[styles.fieldHelper, { color: colors.mutedForeground, marginTop: 12 }]}>
            A photo is optional — you can skip this step and add one later if you'd like.
          </Text>
        )}
      </View>
      {role === "senior" && (
        <View style={[styles.reassureBox, { backgroundColor: colors.success + "18", marginTop: 8 }]}>
          <Ionicons name="checkmark-circle-outline" size={16} color={colors.success} />
          <Text style={[styles.reassureText, { color: colors.mutedForeground }]}>
            You're almost done. Don't worry about getting everything perfect — your profile can be updated anytime.
          </Text>
        </View>
      )}
    </View>
  );
}

function LanguageStep({
  selected,
  onToggle,
  colors,
  role,
}: {
  selected: string[];
  onToggle: (lang: string) => void;
  colors: any;
  role: UserRole;
}) {
  const [showOtherInput, setShowOtherInput] = useState(false);
  const [customLangText, setCustomLangText] = useState("");

  const standardLangs = LANGUAGES.filter((l) => l !== "Other");
  const customLangs = selected.filter((l) => !LANGUAGES.includes(l));

  const addCustomLang = () => {
    const trimmed = customLangText.trim();
    if (!trimmed) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!selected.includes(trimmed)) {
      onToggle(trimmed);
    }
    setCustomLangText("");
    setShowOtherInput(false);
  };

  return (
    <View style={styles.stepContent}>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>Languages you speak</Text>
      <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
        Tap all languages you speak. This helps people find Circles where they share a language.
      </Text>
      {role === "senior" && (
        <View style={[styles.reassureBox, { backgroundColor: colors.primary + "0e" }]}>
          <Ionicons name="chatbubbles-outline" size={16} color={colors.primary} />
          <Text style={[styles.reassureText, { color: colors.mutedForeground }]}>
            Only add languages you'd actually want to speak with others. No need to list every one you know.
          </Text>
        </View>
      )}
      <Text style={[styles.multiHint, { color: colors.mutedForeground }]}>You can select more than one</Text>
      <View style={styles.langGrid}>
        {standardLangs.map((lang) => {
          const active = selected.includes(lang);
          return (
            <Pressable
              key={lang}
              onPress={() => onToggle(lang)}
              style={[styles.langChip, { backgroundColor: active ? colors.primary : colors.card, borderColor: active ? colors.primary : colors.border }]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}
            >
              <Text style={[styles.langChipText, { color: active ? colors.primaryForeground : colors.foreground }]}>{lang}</Text>
              {active && <Ionicons name="checkmark" size={16} color={colors.primaryForeground} />}
            </Pressable>
          );
        })}

        {/* Custom languages already added */}
        {customLangs.map((lang) => (
          <Pressable
            key={lang}
            onPress={() => onToggle(lang)}
            style={[styles.langChip, { backgroundColor: colors.primary, borderColor: colors.primary }]}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: true }}
          >
            <Text style={[styles.langChipText, { color: colors.primaryForeground }]}>{lang}</Text>
            <Ionicons name="close" size={16} color={colors.primaryForeground} />
          </Pressable>
        ))}

        {/* + Other button */}
        <Pressable
          onPress={() => setShowOtherInput((v) => !v)}
          style={[styles.langChip, { backgroundColor: showOtherInput ? colors.secondary : colors.card, borderColor: showOtherInput ? colors.primary : colors.border, borderStyle: "dashed" }]}
          accessibilityRole="button"
          accessibilityLabel="Add another language"
        >
          <Ionicons name={showOtherInput ? "close" : "add"} size={18} color={colors.primary} />
          <Text style={[styles.langChipText, { color: colors.primary }]}>Other</Text>
        </Pressable>
      </View>

      {/* Custom language text input */}
      {showOtherInput && (
        <View style={[styles.otherInputRow, { borderColor: colors.primary, backgroundColor: colors.card }]}>
          <TextInput
            value={customLangText}
            onChangeText={setCustomLangText}
            style={[styles.otherInput, { color: colors.foreground }]}
            placeholder="Type the name of your language"
            placeholderTextColor={colors.mutedForeground}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={addCustomLang}
            accessibilityLabel="Enter language name"
          />
          <Pressable
            onPress={addCustomLang}
            style={[styles.otherAddBtn, { backgroundColor: customLangText.trim() ? colors.primary : colors.muted }]}
            disabled={!customLangText.trim()}
            accessibilityRole="button"
            accessibilityLabel="Add this language"
          >
            <Text style={[styles.otherAddBtnText, { color: customLangText.trim() ? colors.primaryForeground : colors.mutedForeground }]}>Add</Text>
          </Pressable>
        </View>
      )}

      <Text style={[styles.counter, { color: colors.mutedForeground }]}>
        {selected.length} selected
      </Text>
    </View>
  );
}

function EduStep({
  email,
  setEmail,
  colors,
}: {
  email: string;
  setEmail: (s: string) => void;
  colors: any;
}) {
  return (
    <View style={styles.stepContent}>
      <View style={[styles.verifiedBanner, { backgroundColor: colors.primary + "18" }]}>
        <Ionicons name="shield-checkmark" size={32} color={colors.primary} />
        <Text style={[styles.verifiedTitle, { color: colors.primary }]}>Student Verification</Text>
      </View>
      <Text style={[styles.stepSub, { color: colors.mutedForeground }]}>
        We verify students with their university email. Your verification badge builds trust with seniors.
      </Text>
      <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Your .edu email</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        style={[
          styles.input,
          { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
        ]}
        placeholder="yourname@university.edu"
        placeholderTextColor={colors.mutedForeground}
        keyboardType="email-address"
        autoCapitalize="none"
        accessibilityLabel="University email address"
      />
      <Text style={[styles.hint, { color: colors.mutedForeground }]}>
        We only use this for verification. It stays private.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingHorizontal: 22, flexGrow: 1 },
  progressWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 32,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingRight: 4,
    minHeight: 44,
    minWidth: 70,
  },
  backLabel: { fontSize: 17, fontWeight: "600" },
  progressTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  stepContent: { flex: 1, gap: 0 },
  stepTitle: { fontSize: 30, fontWeight: "800", lineHeight: 38, marginBottom: 10 },
  stepSub: { fontSize: 17, lineHeight: 26, marginBottom: 8 },
  multiHint: {
    fontSize: 14,
    fontStyle: "italic",
    marginBottom: 16,
  },
  roleCards: { flexDirection: "row", gap: 14, marginBottom: 20 },
  roleCard: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 2,
    padding: 20,
    alignItems: "center",
    gap: 10,
    minHeight: 160,
    justifyContent: "center",
  },
  roleLabel: { fontSize: 18, fontWeight: "700" },
  roleDesc: { fontSize: 14, lineHeight: 20 },
  tilesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
    marginBottom: 14,
  },
  counter: { textAlign: "center", fontSize: 15, marginBottom: 20 },
  reassureBox: { flexDirection: "row", alignItems: "flex-start", gap: 8, padding: 12, borderRadius: 14, marginBottom: 12 },
  reassureText: { flex: 1, fontSize: 14, lineHeight: 20, fontStyle: "italic" },
  fieldHelper: { fontSize: 14, lineHeight: 20, fontStyle: "italic", marginBottom: 6 },
  searchBar: { flexDirection: "row", alignItems: "center", gap: 10, borderRadius: 14, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 16 },
  searchInput: { flex: 1, fontSize: 17, padding: 0 },
  langGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 14 },
  langChip: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 18, paddingVertical: 14, borderRadius: 20, borderWidth: 2, minHeight: 52 },
  langChipText: { fontSize: 17, fontWeight: "600" },
  slotList: { gap: 14, marginBottom: 20 },
  slotCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 20,
    borderRadius: 18,
    borderWidth: 2,
    minHeight: 76,
  },
  slotCheck: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  slotLabel: { fontSize: 20, fontWeight: "700" },
  slotSub: { fontSize: 14, marginTop: 2 },
  form: { gap: 0, marginBottom: 10 },
  fieldLabel: { fontSize: 17, fontWeight: "600", marginTop: 14, marginBottom: 8 },
  input: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    minHeight: 56,
  },
  bioInput: { minHeight: 100, textAlignVertical: "top" },
  verifiedBanner: {
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    gap: 10,
    marginBottom: 18,
  },
  verifiedTitle: { fontSize: 22, fontWeight: "700" },
  hint: { fontSize: 14, lineHeight: 20, marginTop: 8 },
  nextBtn: {
    minHeight: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 28,
    marginBottom: 10,
  },
  nextBtnText: { fontSize: 20, fontWeight: "700" },
  otherInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  otherInput: { flex: 1, fontSize: 17, minHeight: 44 },
  otherAddBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 12, minHeight: 44, alignItems: "center", justifyContent: "center" },
  otherAddBtnText: { fontSize: 16, fontWeight: "700" },
});
