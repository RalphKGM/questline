import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Keyboard,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useQuestStore } from "../../store/questStore";
import { AvailableProcess } from "../../types";
import { COLORS, TIER_CONFIG } from "../../constants";

export default function AddQuestScreen() {
  const router = useRouter();
  const { generateQuest, fetchAvailable, availableProcesses, isGenerating } = useQuestStore();
  const [input, setInput] = useState("");

  useEffect(() => { fetchAvailable(); }, []);

  const handleGenerate = async (text?: string) => {
    const value = text || input.trim();
    if (!value) return;
    Keyboard.dismiss();
    try {
      const quest = await generateQuest(value);
      router.replace(`/quest/${quest.id}`);
    } catch (e: any) {
      Alert.alert("Quest Not Found", e.message || "Try describing what document or ID you need.");
    }
  };

  const renderProcess = ({ item }: { item: AvailableProcess }) => {
    const tier = TIER_CONFIG[item.tier];
    return (
      <TouchableOpacity
        style={styles.processCard}
        onPress={() => handleGenerate(item.title)}
        activeOpacity={0.7}
      >
        <View style={[styles.tierDot, { backgroundColor: tier.color }]} />
        <View style={styles.processInfo}>
          <Text style={styles.processTitle}>{item.title}</Text>
          <Text style={styles.processAgency}>{item.agency}</Text>
          <Text style={styles.processMeta}>~{item.estimated_days} days · {tier.label}</Text>
        </View>
        <Feather name="chevron-right" size={16} color={COLORS.textMuted} />
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.headerSub}>New Adventure</Text>
        <Text style={styles.headerTitle}>Add Quest</Text>
      </View>

      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>What do you need to get?</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="e.g. SSS ID, NBI Clearance, Driver's License..."
            placeholderTextColor={COLORS.textMuted}
            returnKeyType="go"
            onSubmitEditing={() => handleGenerate()}
            editable={!isGenerating}
          />
          <TouchableOpacity
            style={[styles.goBtn, isGenerating && styles.goBtnDisabled]}
            onPress={() => handleGenerate()}
            disabled={isGenerating || !input.trim()}
          >
            {isGenerating ? (
              <ActivityIndicator size="small" color={COLORS.bg} />
            ) : (
              <Feather name="arrow-right" size={20} color={COLORS.bg} />
            )}
          </TouchableOpacity>
        </View>
        {isGenerating && (
          <Text style={styles.generatingText}>
            Generating your quest...
          </Text>
        )}
      </View>

      <Text style={styles.sectionLabel}>Available Quests</Text>

      <FlatList
        data={availableProcesses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={renderProcess}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerSub: { fontSize: 11, color: COLORS.textMuted, letterSpacing: 1, textTransform: "uppercase" },
  headerTitle: { fontSize: 24, fontWeight: "700", color: COLORS.textPrimary, marginTop: 2 },
  inputSection: { padding: 20, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  inputLabel: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 10 },
  inputRow: { flexDirection: "row", gap: 10 },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  goBtn: {
    backgroundColor: COLORS.gold,
    borderRadius: 12,
    width: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  goBtnDisabled: { opacity: 0.5 },
  generatingText: { color: COLORS.gold, fontSize: 12, marginTop: 8 },
  sectionLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    letterSpacing: 1,
    textTransform: "uppercase",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 8,
  },
  list: { paddingHorizontal: 16, paddingBottom: 32, gap: 8 },
  processCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  tierDot: { width: 8, height: 8, borderRadius: 4 },
  processInfo: { flex: 1 },
  processTitle: { fontSize: 15, fontWeight: "600", color: COLORS.textPrimary },
  processAgency: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  processMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 4 },
});
