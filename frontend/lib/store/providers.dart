import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/api.dart';
import '../models/models.dart';

// ── Quest Store ──────────────────────────────────────────────────────────────

class QuestState {
  final List<Quest> quests;
  final List<AvailableProcess> availableProcesses;
  final bool isLoading;
  final bool isGenerating;
  final String? error;

  const QuestState({
    this.quests = const [],
    this.availableProcesses = const [],
    this.isLoading = false,
    this.isGenerating = false,
    this.error,
  });

  QuestState copyWith({
    List<Quest>? quests,
    List<AvailableProcess>? availableProcesses,
    bool? isLoading,
    bool? isGenerating,
    String? error,
  }) =>
      QuestState(
        quests: quests ?? this.quests,
        availableProcesses: availableProcesses ?? this.availableProcesses,
        isLoading: isLoading ?? this.isLoading,
        isGenerating: isGenerating ?? this.isGenerating,
        error: error,
      );
}

class QuestNotifier extends StateNotifier<QuestState> {
  QuestNotifier() : super(const QuestState());

  Future<void> fetchQuests() async {
    state = state.copyWith(isLoading: true);
    try {
      final quests = await QuestApi.list();
      state = state.copyWith(quests: quests, isLoading: false);
    } catch (e) {
      state = state.copyWith(error: e.toString(), isLoading: false);
    }
  }

  Future<void> fetchAvailable() async {
    try {
      final processes = await QuestApi.available();
      state = state.copyWith(availableProcesses: processes);
    } catch (e) {
      state = state.copyWith(error: e.toString());
    }
  }

  Future<Quest> generateQuest(String input) async {
    state = state.copyWith(isGenerating: true);
    try {
      final quest = await QuestApi.generate(input);
      state = state.copyWith(
        quests: [quest, ...state.quests],
        isGenerating: false,
      );
      return quest;
    } catch (e) {
      state = state.copyWith(error: e.toString(), isGenerating: false);
      rethrow;
    }
  }

  Future<void> refreshQuest(String id) async {
    try {
      final quest = await QuestApi.get(id);
      state = state.copyWith(
        quests: state.quests.map((q) => q.id == id ? quest : q).toList(),
      );
    } catch (e) {
      state = state.copyWith(error: e.toString());
    }
  }

  Future<void> deleteQuest(String id) async {
    try {
      await QuestApi.delete(id);
      state = state.copyWith(quests: state.quests.where((q) => q.id != id).toList());
    } catch (e) {
      state = state.copyWith(error: e.toString());
    }
  }
}

final questProvider = StateNotifierProvider<QuestNotifier, QuestState>(
  (_) => QuestNotifier(),
);

// ── Progress Store ───────────────────────────────────────────────────────────

class ProgressState {
  final Map<String, UserProgress> progress;
  final bool isLoading;
  final String? error;

  const ProgressState({
    this.progress = const {},
    this.isLoading = false,
    this.error,
  });

  ProgressState copyWith({
    Map<String, UserProgress>? progress,
    bool? isLoading,
    String? error,
  }) =>
      ProgressState(
        progress: progress ?? this.progress,
        isLoading: isLoading ?? this.isLoading,
        error: error,
      );
}

class ProgressNotifier extends StateNotifier<ProgressState> {
  ProgressNotifier() : super(const ProgressState());

  Future<void> fetchProgress(String questId) async {
    state = state.copyWith(isLoading: true);
    try {
      final progress = await ProgressApi.get(questId);
      state = state.copyWith(
        progress: {...state.progress, questId: progress},
        isLoading: false,
      );
    } catch (e) {
      state = state.copyWith(error: e.toString(), isLoading: false);
    }
  }

  Future<CompleteStepResult> completeStep(
    String questId,
    String stepId, {
    String? waitUntil,
  }) async {
    try {
      final result = await ProgressApi.completeStep(questId, stepId, waitUntil: waitUntil);
      await fetchProgress(questId);
      return result;
    } catch (e) {
      state = state.copyWith(error: e.toString());
      rethrow;
    }
  }
}

final progressProvider = StateNotifierProvider<ProgressNotifier, ProgressState>(
  (_) => ProgressNotifier(),
);
