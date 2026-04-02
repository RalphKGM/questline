import { useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuestStore } from "../../store/questStore";
import { COLORS, TIER_CONFIG } from "../../constants";

export default function RewardScreen() {
  const { questId } = useLocalSearchParams<{ questId: string }>();
  const router = useRouter();
  const { quests } = useQuestStore();
  const quest = quests.find((q) => q.id === questId);

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(200),
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
          Animated.timing(glowAnim, { toValue: 0, duration: 1200, useNativeDriver: true }),
        ])
      ),
    ]).start();
  }, []);

  if (!quest) {
    router.replace("/");
    return null;
  }

  const reward = quest.quest_rewards[0];
  const tier = TIER_CONFIG[quest.tier];

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <View style={styles.inner}>
        <Animated.View style={[styles.iconWrapper, { opacity: glowOpacity }]}>
          <View style={[styles.iconCircle, { borderColor: tier.color }]}>
            <Feather name="award" size={56} color={tier.color} />
          </View>
        </Animated.View>

        <Animated.View style={[styles.content, { opacity: opacityAnim, transform: [{ scale: scaleAnim }] }]}>
          <Text style={styles.completedLabel}>Quest Complete</Text>
          <Text style={styles.questTitle}>{quest.title}</Text>

          <View style={[styles.rewardCard, { borderColor: tier.color }]}>
            <Text style={styles.rewardEarned}>Reward Earned</Text>
            <Text style={[styles.rewardTitle, { color: tier.color }]}>{reward?.title}</Text>
            <Text style={styles.rewardDesc}>{reward?.description}</Text>
          </View>

          <Text style={styles.lore}>{quest.lore}</Text>
        </Animated.View>

        <TouchableOpacity
          style={[styles.doneBtn, { backgroundColor: tier.color }]}
          onPress={() => router.replace("/")}
          activeOpacity={0.8}
        >
          <Text style={styles.doneBtnText}>Return to Adventure Log</Text>
          <Feather name="arrow-right" size={18} color={COLORS.bg} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  inner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    gap: 24,
  },
  iconWrapper: { alignItems: "center" },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
  },
  content: { alignItems: "center", gap: 12, width: "100%" },
  completedLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  questTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.textPrimary,
    textAlign: "center",
    lineHeight: 32,
  },
  rewardCard: {
    width: "100%",
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  rewardEarned: { fontSize: 11, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 1 },
  rewardTitle: { fontSize: 22, fontWeight: "700" },
  rewardDesc: { fontSize: 13, color: COLORS.textSecondary, textAlign: "center", lineHeight: 20 },
  lore: {
    fontSize: 13,
    color: COLORS.gold,
    fontStyle: "italic",
    textAlign: "center",
    lineHeight: 22,
  },
  doneBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 28,
    width: "100%",
  },
  doneBtnText: { fontSize: 16, fontWeight: "700", color: COLORS.bg },
});
