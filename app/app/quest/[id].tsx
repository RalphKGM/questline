import { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuestStore } from "../../store/questStore";
import { useProgressStore } from "../../store/progressStore";
import { ChapterHeader } from "../../components/ChapterHeader";
import { StepItem } from "../../components/StepItem";
import { COLORS, TIER_CONFIG } from "../../constants";
import { QuestChapter, QuestStep } from "../../types";

export default function QuestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { quests, refreshQuest } = useQuestStore();
  const { fetchProgress, progress } = useProgressStore();

  const quest = quests.find((q) => q.id === id);
  const questProgress = progress[id];

  useEffect(() => {
    if (id) {
      refreshQuest(id);
      fetchProgress(id);
    }
  }, [id]);

  if (!quest) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.gold} size="large" />
      </View>
    );
  }

  const tier = TIER_CONFIG[quest.tier];
  const progressPct = quest.total_steps > 0
    ? Math.round((quest.completed_steps / quest.total_steps) * 100)
    : 0;

  const handleStepPress = (step: QuestStep) => {
    if (step.status !== "active") return;
    router.push(`/step/${step.id}?questId=${quest.id}`);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={[styles.tierBadge, { borderColor: tier.color }]}>
          <Text style={[styles.tierText, { color: tier.color }]}>{tier.label}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.questHeader}>
          <Text style={styles.questTitle}>{quest.title}</Text>
          <Text style={styles.questLore}>{quest.lore}</Text>
          <Text style={styles.questDesc}>{quest.description}</Text>

          <View style={styles.progressRow}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%`, backgroundColor: tier.color }]} />
            </View>
            <Text style={[styles.progressText, { color: tier.color }]}>
              {quest.completed_steps}/{quest.total_steps}
            </Text>
          </View>
        </View>

        {quest.quest_chapters
          .sort((a, b) => a.order - b.order)
          .map((chapter: QuestChapter, ci: number) => {
            const isCurrentChapter = questProgress?.current_chapter_id === chapter.id;
            const isCompleted = chapter.quest_steps.every((s) => s.status === "completed");

            return (
              <View key={chapter.id} style={styles.chapterBlock}>
                <ChapterHeader
                  chapter={chapter}
                  index={ci}
                  isActive={isCurrentChapter}
                  isCompleted={isCompleted}
                />
                {chapter.quest_steps
                  .sort((a, b) => a.order - b.order)
                  .map((step: QuestStep) => (
                    <StepItem
                      key={step.id}
                      step={step}
                      onPress={() => handleStepPress(step)}
                    />
                  ))}
              </View>
            );
          })}

        {quest.quest_rewards[0] && (
          <View style={styles.rewardPreview}>
            <Feather name="gift" size={16} color={COLORS.gold} />
            <Text style={styles.rewardLabel}>Quest Reward</Text>
            <Text style={styles.rewardTitle}>{quest.quest_rewards[0].title}</Text>
          </View>
        )}
      </ScrollView>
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
  backBtn: { padding: 4 },
  tierBadge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tierText: { fontSize: 11, fontWeight: "600" },
  scroll: { padding: 20, paddingBottom: 48 },
  questHeader: { marginBottom: 28 },
  questTitle: { fontSize: 26, fontWeight: "700", color: COLORS.textPrimary, lineHeight: 32 },
  questLore: {
    fontSize: 13,
    color: COLORS.gold,
    fontStyle: "italic",
    marginTop: 8,
    lineHeight: 20,
  },
  questDesc: { fontSize: 14, color: COLORS.textSecondary, marginTop: 10, lineHeight: 22 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 16 },
  progressTrack: {
    flex: 1,
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 2 },
  progressText: { fontSize: 12, fontWeight: "600", minWidth: 36 },
  chapterBlock: { marginBottom: 24 },
  rewardPreview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.goldDim,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.gold,
    marginTop: 8,
  },
  rewardLabel: { fontSize: 11, color: COLORS.gold, textTransform: "uppercase", letterSpacing: 1 },
  rewardTitle: { fontSize: 14, fontWeight: "600", color: COLORS.goldLight, marginLeft: "auto" },
});
