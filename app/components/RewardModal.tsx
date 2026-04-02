import { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Animated,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { QuestReward, QuestTier } from "../types";
import { COLORS, TIER_CONFIG } from "../constants";

interface Props {
  visible: boolean;
  reward: QuestReward;
  questTitle: string;
  tier: QuestTier;
  onClose: () => void;
}

export function RewardModal({ visible, reward, questTitle, tier, onClose }: Props) {
  const scale = useRef(new Animated.Value(0.8)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const tierConfig = TIER_CONFIG[tier];

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, friction: 6, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    } else {
      scale.setValue(0.8);
      opacity.setValue(0);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Animated.View style={[styles.card, { opacity, transform: [{ scale }], borderColor: tierConfig.color }]}>
          <View style={[styles.iconCircle, { borderColor: tierConfig.color }]}>
            <Feather name="award" size={40} color={tierConfig.color} />
          </View>

          <Text style={styles.completeLabel}>Quest Complete!</Text>
          <Text style={styles.questTitle}>{questTitle}</Text>

          <View style={[styles.rewardBox, { borderColor: tierConfig.color + "55" }]}>
            <Text style={styles.rewardEarned}>Reward</Text>
            <Text style={[styles.rewardTitle, { color: tierConfig.color }]}>{reward.title}</Text>
            <Text style={styles.rewardDesc}>{reward.description}</Text>
          </View>

          <TouchableOpacity
            style={[styles.closeBtn, { backgroundColor: tierConfig.color }]}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={styles.closeBtnText}>Claim Reward</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "#000000cc",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 28,
    alignItems: "center",
    gap: 14,
  },
  iconCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.bg,
  },
  completeLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  questTitle: { fontSize: 18, fontWeight: "700", color: COLORS.textPrimary, textAlign: "center" },
  rewardBox: {
    width: "100%",
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
    gap: 4,
  },
  rewardEarned: { fontSize: 10, color: COLORS.textMuted, textTransform: "uppercase", letterSpacing: 1 },
  rewardTitle: { fontSize: 20, fontWeight: "700" },
  rewardDesc: { fontSize: 13, color: COLORS.textSecondary, textAlign: "center", lineHeight: 20 },
  closeBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  closeBtnText: { fontSize: 15, fontWeight: "700", color: COLORS.bg },
});
