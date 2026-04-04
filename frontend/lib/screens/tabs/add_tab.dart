import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../constants/app_colors.dart';
import '../../store/providers.dart';
import '../../constants/app_colors.dart';

class AddTab extends ConsumerStatefulWidget {
  const AddTab({super.key});

  @override
  ConsumerState<AddTab> createState() => _AddTabState();
}

class _AddTabState extends ConsumerState<AddTab> {
  final _ctrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    Future.microtask(() => ref.read(questProvider.notifier).fetchAvailable());
  }

  Future<void> _generate([String? text]) async {
    final value = text ?? _ctrl.text.trim();
    if (value.isEmpty) return;
    FocusScope.of(context).unfocus();
    try {
      final quest = await ref.read(questProvider.notifier).generateQuest(value);
      if (mounted) context.go('/quest/${quest.id}');
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString().replaceFirst('Exception: ', ''))),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(questProvider);

    return SafeArea(
      child: Column(
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
            decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.border))),
            child: const Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('NEW ADVENTURE',
                  style: TextStyle(fontSize: 11, color: AppColors.textMuted, letterSpacing: 1)),
              SizedBox(height: 2),
              Text('Add Quest',
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
            ]),
          ),

          // Input
          Container(
            padding: const EdgeInsets.all(20),
            decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.border))),
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Text("What do you need to get?",
                  style: TextStyle(fontSize: 13, color: AppColors.textSecondary)),
              const SizedBox(height: 10),
              Row(children: [
                Expanded(
                  child: TextField(
                    controller: _ctrl,
                    enabled: !state.isGenerating,
                    style: const TextStyle(color: AppColors.textPrimary, fontSize: 15),
                    textInputAction: TextInputAction.go,
                    onSubmitted: (_) => _generate(),
                    decoration: InputDecoration(
                      hintText: "e.g. SSS ID, NBI Clearance...",
                      hintStyle: const TextStyle(color: AppColors.textMuted),
                      filled: true,
                      fillColor: AppColors.surface,
                      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(color: AppColors.border)),
                      enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(color: AppColors.border)),
                      focusedBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(color: AppColors.gold)),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                GestureDetector(
                  onTap: state.isGenerating ? null : () => _generate(),
                  child: Container(
                    width: 48,
                    height: 48,
                    decoration: BoxDecoration(
                      color: state.isGenerating ? AppColors.goldDim : AppColors.gold,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: state.isGenerating
                        ? const Padding(
                            padding: EdgeInsets.all(12),
                            child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.bg))
                        : const Icon(Icons.arrow_forward, color: AppColors.bg),
                  ),
                ),
              ]),
              if (state.isGenerating)
                const Padding(
                  padding: EdgeInsets.only(top: 8),
                  child: Text('Generating your quest...',
                      style: TextStyle(color: AppColors.gold, fontSize: 12)),
                ),
            ]),
          ),

          const Padding(
            padding: EdgeInsets.fromLTRB(20, 16, 20, 8),
            child: Align(
              alignment: Alignment.centerLeft,
              child: Text('AVAILABLE QUESTS',
                  style: TextStyle(fontSize: 11, color: AppColors.textMuted, letterSpacing: 1)),
            ),
          ),

          Expanded(
            child: ListView.separated(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
              itemCount: state.availableProcesses.length,
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (_, i) {
                final p = state.availableProcesses[i];
                final tier = tierConfigs[p.tier];
                return GestureDetector(
                  onTap: () => _generate(p.title),
                  child: Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: AppColors.surface,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.border),
                    ),
                    child: Row(children: [
                      Container(
                          width: 8,
                          height: 8,
                          decoration: BoxDecoration(
                              color: tier?.color ?? AppColors.textMuted,
                              shape: BoxShape.circle)),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(p.title,
                              style: const TextStyle(
                                  fontSize: 15, fontWeight: FontWeight.w600, color: AppColors.textPrimary)),
                          Text(p.agency,
                              style: const TextStyle(fontSize: 12, color: AppColors.textSecondary)),
                          Text('~${p.estimatedDays} days · ${tier?.label ?? p.tier}',
                              style: const TextStyle(fontSize: 11, color: AppColors.textMuted)),
                        ]),
                      ),
                      const Icon(Icons.chevron_right, color: AppColors.textMuted, size: 16),
                    ]),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }
}
