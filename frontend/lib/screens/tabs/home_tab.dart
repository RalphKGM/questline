import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../constants/app_colors.dart';
import '../../store/providers.dart';
import '../../widgets/quest_card.dart';

class HomeTab extends ConsumerStatefulWidget {
  const HomeTab({super.key});

  @override
  ConsumerState<HomeTab> createState() => _HomeTabState();
}

class _HomeTabState extends ConsumerState<HomeTab> {
  @override
  void initState() {
    super.initState();
    Future.microtask(() => ref.read(questProvider.notifier).fetchQuests());
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(questProvider);
    final active = state.quests.where((q) => !q.isCompleted).toList();
    final completed = state.quests.where((q) => q.isCompleted).toList();

    return SafeArea(
      child: Column(
        children: [
          // Header
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
            decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.border))),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  const Text('ADVENTURE LOG',
                      style: TextStyle(fontSize: 11, color: AppColors.textMuted, letterSpacing: 1)),
                  const SizedBox(height: 2),
                  const Text('Your Quests',
                      style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
                ]),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                  decoration: BoxDecoration(
                    color: AppColors.goldDim,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: AppColors.gold),
                  ),
                  child: Text('${active.length} Active',
                      style: const TextStyle(color: AppColors.gold, fontSize: 12, fontWeight: FontWeight.w600)),
                ),
              ],
            ),
          ),

          // List
          Expanded(
            child: state.isLoading && state.quests.isEmpty
                ? const Center(child: CircularProgressIndicator(color: AppColors.gold))
                : RefreshIndicator(
                    color: AppColors.gold,
                    onRefresh: () => ref.read(questProvider.notifier).fetchQuests(),
                    child: ListView(
                      padding: const EdgeInsets.all(16),
                      children: [
                        if (active.isEmpty)
                          Padding(
                            padding: const EdgeInsets.symmetric(vertical: 60),
                            child: Column(children: [
                              const Icon(Icons.menu_book, size: 48, color: AppColors.textMuted),
                              const SizedBox(height: 12),
                              const Text('No Active Quests',
                                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600, color: AppColors.textSecondary)),
                              const SizedBox(height: 6),
                              const Text('Tap "Add Quest" to begin your first adventure',
                                  textAlign: TextAlign.center,
                                  style: TextStyle(fontSize: 14, color: AppColors.textMuted)),
                            ]),
                          ),
                        ...active.map((q) => Padding(
                              padding: const EdgeInsets.only(bottom: 12),
                              child: QuestCard(quest: q, onTap: () => context.push('/quest/${q.id}')),
                            )),
                        if (completed.isNotEmpty) ...[
                          const Padding(
                            padding: EdgeInsets.symmetric(vertical: 8),
                            child: Text('COMPLETED',
                                style: TextStyle(
                                    fontSize: 11, color: AppColors.textMuted, letterSpacing: 1)),
                          ),
                          ...completed.map((q) => Padding(
                                padding: const EdgeInsets.only(bottom: 12),
                                child: QuestCard(
                                    quest: q,
                                    onTap: () => context.push('/quest/${q.id}'),
                                    dimmed: true),
                              )),
                        ],
                      ],
                    ),
                  ),
          ),
        ],
      ),
    );
  }
}
