import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuestStore } from "../../store/questStore";
import { useProgressStore } from "../../store/progressStore";
import { MapStep } from "../../components/MapStep";
import { COLORS, STEP_TYPE_CONFIG, TIER_CONFIG } from "../../constants";
import { QuestStep, QuestChapter } from "../../types";
import { addDays, format } from "date-fns";

export default function StepScreen() {
  const { id, questId } = useLocalSearchParams<{ id: string; questId: string }>();
  const router = useRouter();
  const { quests, refreshQuest } = useQuestStore();
  const { completeStep } = useProgressStore();
  const [completing, setCompleting] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const quest = quests.find((q) => q.id === questId);
  const step = quest?.quest_chapters
    .flatMap((ch: QuestChapter) => ch.quest_steps)
    .find((s: QuestStep) => s.id === id);

  if (!quest || !step) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.gold} />
      </View>
    );
  }

  const typeConfig = STEP_TYPE_CONFIG[step.type];
  const tier = TIER_CONFIG[quest.tier];

  const handleAction = async () => {
    if (step.type === "visit_url" && step.action_url) {
      await Linking.openURL(step.action_url);
      return;
    }
    if (step.type === "visit_office") {
      setShowMap(true);
      return;
    }
    handleComplete();
  };

  const handleComplete = async () => {
    setCompleting(true);
    try {
      let waitUntil: string | undefined;
      if (step.type === "wait" && step.wait_days_max) {
        waitUntil = addDays(new Date(), step.wait_days_max).toISOString();
      }

      const result = await completeStep(questId, step.id, waitUntil);
      await refreshQuest(questId);

      if (result.is_quest_complete) {
        router.replace(`/reward/${questId}`);
      } else {
        router.back();
      }
    } catch (e: any) {
      Alert.alert("Error", e.message);
    } finally {
      setCompleting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <Feather name="x" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
        <View style={[styles.typeBadge, { backgroundColor: typeConfig.color + "22", borderColor: typeConfig.color }]}>
          <Feather name={typeConfig.icon as any} size={12} color={typeConfig.color} />
          <Text style={[styles.typeText, { color: typeConfig.color }]}>{typeConfig.label}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.stepTitle}>{step.title}</Text>
        <Text style={styles.stepDesc}>{step.description}</Text>

        <View style={styles.detailsBox}>
          <Text style={styles.detailsLabel}>What to do</Text>
          <Text style={styles.detailsText}>{step.details}</Text>
        </View>

        {step.documents && step.documents.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              <Feather name="file-text" size={13} color={COLORS.textMuted} /> Documents Needed
            </Text>
            {step.documents.map((doc, i) => (
              <View key={i} style={styles.listItem}>
                <View style={styles.bullet} />
                <Text style={styles.listText}>{doc}</Text>
              </View>
            ))}
          </View>
        )}

        {step.form_fields && step.form_fields.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              <Feather name="edit-3" size={13} color={COLORS.textMuted} /> Form Fields
            </Text>
            {step.form_fields.map((field, i) => (
              <View key={i} style={styles.listItem}>
                <View style={styles.bullet} />
                <Text style={styles.listText}>{field}</Text>
              </View>
            ))}
          </View>
        )}

        {step.type === "wait" && step.wait_days_min != null && (
          <View style={styles.waitBox}>
            <Feather name="clock" size={20} color={COLORS.gold} />
            <View>
              <Text style={styles.waitLabel}>Estimated Wait</Text>
              <Text style={styles.waitText}>
                {step.wait_days_min}–{step.wait_days_max} business days
              </Text>
              {step.wait_days_max && (
                <Text style={styles.waitDate}>
                  Expected by {format(addDays(new Date(), step.wait_days_max), "MMM d, yyyy")}
                </Text>
              )}
            </View>
          </View>
        )}

        {showMap && step.office_query && (
          <MapStep query={step.office_query} onDone={handleComplete} />
        )}
      </ScrollView>

      <View style={styles.footer}>
        {!showMap && (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: typeConfig.color }]}
            onPress={handleAction}
            activeOpacity={0.8}
          >
            <Text style={styles.actionBtnText}>{step.action_label}</Text>
            <Feather name="arrow-right" size={18} color={COLORS.bg} />
          </TouchableOpacity>
        )}

        {(step.type !== "visit_url" && !showMap) && (
          <TouchableOpacity
            style={styles.completeBtn}
            onPress={handleComplete}
            disabled={completing}
          >
            {completing ? (
              <ActivityIndicator size="small" color={COLORS.teal} />
            ) : (
              <Text style={styles.completeBtnText}>Mark as Complete</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  center: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: COLORS.bg },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  closeBtn: { padding: 4 },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  typeText: { fontSize: 11, fontWeight: "600" },
  scroll: { padding: 20, paddingBottom: 16 },
  stepTitle: { fontSize: 22, fontWeight: "700", color: COLORS.textPrimary, lineHeight: 30 },
  stepDesc: { fontSize: 14, color: COLORS.textSecondary, marginTop: 8, lineHeight: 22 },
  detailsBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  detailsLabel: { fontSize: 11, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 },
  detailsText: { fontSize: 14, color: COLORS.textPrimary, lineHeight: 24 },
  section: { marginTop: 20 },
  sectionLabel: { fontSize: 12, color: COLORS.textMuted, marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.8 },
  listItem: { flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 8 },
  bullet: { width: 5, height: 5, borderRadius: 3, backgroundColor: COLORS.textMuted, marginTop: 7 },
  listText: { flex: 1, fontSize: 14, color: COLORS.textPrimary, lineHeight: 22 },
  waitBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COLORS.goldDim,
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  waitLabel: { fontSize: 11, color: COLORS.gold, textTransform: "uppercase", letterSpacing: 1 },
  waitText: { fontSize: 16, fontWeight: "600", color: COLORS.goldLight, marginTop: 2 },
  waitDate: { fontSize: 12, color: COLORS.gold, marginTop: 4 },
  footer: { padding: 16, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.border },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingVertical: 16,
    gap: 8,
  },
  actionBtnText: { fontSize: 16, fontWeight: "700", color: COLORS.bg },
  completeBtn: { alignItems: "center", paddingVertical: 10 },
  completeBtnText: { fontSize: 14, color: COLORS.teal, fontWeight: "500" },
});
