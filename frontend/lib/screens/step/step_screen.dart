import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:intl/intl.dart';
import '../../constants/app_colors.dart';
import '../../store/providers.dart';
import '../../widgets/map_step.dart';

class StepScreen extends ConsumerStatefulWidget {
  final String id;
  final String questId;
  const StepScreen({super.key, required this.id, required this.questId});

  @override
  ConsumerState<StepScreen> createState() => _StepScreenState();
}

class _StepScreenState extends ConsumerState<StepScreen> {
  bool _completing = false;
  bool _showMap = false;

  @override
  Widget build(BuildContext context) {
    final questState = ref.watch(questProvider);
    final quest = questState.quests.where((q) => q.id == widget.questId).firstOrNull;
    final step = quest?.questChapters
        .expand((ch) => ch.questSteps)
        .where((s) => s.id == widget.id)
        .firstOrNull;

    if (quest == null || step == null) {
      return const Scaffold(body: Center(child: CircularProgressIndicator(color: AppColors.gold)));
    }

    final typeConfig = stepTypeConfigs[step.type];
    final tier = tierConfigs[quest.tier];

    return Scaffold(
      body: SafeArea(
        child: Column(children: [
          // Top bar
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.border))),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                IconButton(
                  onPressed: () => context.pop(),
                  icon: const Icon(Icons.close, color: AppColors.textSecondary),
                  padding: EdgeInsets.zero,
                  constraints: const BoxConstraints(),
                ),
                if (typeConfig != null)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: typeConfig.color.withOpacity(0.13),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: typeConfig.color),
                    ),
                    child: Row(children: [
                      Icon(typeConfig.icon, size: 12, color: typeConfig.color),
                      const SizedBox(width: 5),
                      Text(typeConfig.label,
                          style: TextStyle(
                              fontSize: 11, fontWeight: FontWeight.w600, color: typeConfig.color)),
                    ]),
                  ),
              ],
            ),
          ),

          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(20),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(step.title,
                    style: const TextStyle(
                        fontSize: 22, fontWeight: FontWeight.w700, color: AppColors.textPrimary, height: 1.4)),
                const SizedBox(height: 8),
                Text(step.description,
                    style: const TextStyle(fontSize: 14, color: AppColors.textSecondary, height: 1.6)),
                const SizedBox(height: 20),

                // Details
                Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppColors.surface,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    const Text('WHAT TO DO',
                        style: TextStyle(fontSize: 11, color: AppColors.textMuted, letterSpacing: 1)),
                    const SizedBox(height: 8),
                    Text(step.details,
                        style: const TextStyle(
                            fontSize: 14, color: AppColors.textPrimary, height: 1.6)),
                  ]),
                ),

                // Documents
                if (step.documents.isNotEmpty) ...[
                  const SizedBox(height: 20),
                  const Text('DOCUMENTS NEEDED',
                      style: TextStyle(fontSize: 12, color: AppColors.textMuted, letterSpacing: 0.8)),
                  const SizedBox(height: 10),
                  ...step.documents.map((doc) => Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Container(
                            width: 5,
                            height: 5,
                            margin: const EdgeInsets.only(top: 7),
                            decoration: const BoxDecoration(
                                color: AppColors.textMuted, shape: BoxShape.circle),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                              child: Text(doc,
                                  style: const TextStyle(
                                      fontSize: 14, color: AppColors.textPrimary, height: 1.6))),
                        ]),
                      )),
                ],

                // Form fields
                if (step.formFields.isNotEmpty) ...[
                  const SizedBox(height: 20),
                  const Text('FORM FIELDS',
                      style: TextStyle(fontSize: 12, color: AppColors.textMuted, letterSpacing: 0.8)),
                  const SizedBox(height: 10),
                  ...step.formFields.map((f) => Padding(
                        padding: const EdgeInsets.only(bottom: 8),
                        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Container(
                            width: 5,
                            height: 5,
                            margin: const EdgeInsets.only(top: 7),
                            decoration: const BoxDecoration(
                                color: AppColors.textMuted, shape: BoxShape.circle),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                              child: Text(f,
                                  style: const TextStyle(
                                      fontSize: 14, color: AppColors.textPrimary, height: 1.6))),
                        ]),
                      )),
                ],

                // Wait box
                if (step.type == 'wait' && step.waitDaysMin != null) ...[
                  const SizedBox(height: 20),
                  Container(
                    padding: const EdgeInsets.all(16),
                    decoration: BoxDecoration(
                      color: AppColors.goldDim,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppColors.gold),
                    ),
                    child: Row(children: [
                      const Icon(Icons.access_time, color: AppColors.gold, size: 20),
                      const SizedBox(width: 14),
                      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        const Text('ESTIMATED WAIT',
                            style: TextStyle(
                                fontSize: 11, color: AppColors.gold, letterSpacing: 1)),
                        const SizedBox(height: 2),
                        Text('${step.waitDaysMin}–${step.waitDaysMax} business days',
                            style: const TextStyle(
                                fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.goldLight)),
                        if (step.waitDaysMax != null)
                          Text(
                            'Expected by ${DateFormat('MMM d, yyyy').format(DateTime.now().add(Duration(days: step.waitDaysMax!)))}',
                            style: const TextStyle(fontSize: 12, color: AppColors.gold),
                          ),
                      ]),
                    ]),
                  ),
                ],

                // Map
                if (_showMap && step.officeQuery != null) ...[
                  const SizedBox(height: 16),
                  MapStepWidget(
                    query: step.officeQuery!,
                    onDone: _handleComplete,
                  ),
                ],

                const SizedBox(height: 16),
              ]),
            ),
          ),

          // Footer
          Container(
            padding: const EdgeInsets.all(16),
            decoration: const BoxDecoration(border: Border(top: BorderSide(color: AppColors.border))),
            child: Column(children: [
              if (!_showMap)
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: _completing ? null : _handleAction,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: typeConfig?.color ?? AppColors.gold,
                      foregroundColor: AppColors.bg,
                      padding: const EdgeInsets.symmetric(vertical: 16),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                    icon: const Icon(Icons.arrow_forward, size: 18),
                    label: Text(step.actionLabel,
                        style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                  ),
                ),
              if (step.type != 'visit_url' && !_showMap) ...[
                const SizedBox(height: 10),
                TextButton(
                  onPressed: _completing ? null : _handleComplete,
                  child: _completing
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2, color: AppColors.teal))
                      : const Text('Mark as Complete',
                          style: TextStyle(fontSize: 14, color: AppColors.teal, fontWeight: FontWeight.w500)),
                ),
              ],
            ]),
          ),
        ]),
      ),
    );
  }

  Future<void> _handleAction() async {
    final questState = ref.read(questProvider);
    final quest = questState.quests.where((q) => q.id == widget.questId).firstOrNull;
    final step = quest?.questChapters
        .expand((ch) => ch.questSteps)
        .where((s) => s.id == widget.id)
        .firstOrNull;
    if (step == null) return;

    if (step.type == 'visit_url' && step.actionUrl != null) {
      await launchUrl(Uri.parse(step.actionUrl!));
      return;
    }
    if (step.type == 'visit_office') {
      setState(() => _showMap = true);
      return;
    }
    await _handleComplete();
  }

  Future<void> _handleComplete() async {
    setState(() => _completing = true);
    try {
      final questState = ref.read(questProvider);
      final quest = questState.quests.where((q) => q.id == widget.questId).firstOrNull;
      final step = quest?.questChapters
          .expand((ch) => ch.questSteps)
          .where((s) => s.id == widget.id)
          .firstOrNull;

      String? waitUntil;
      if (step?.type == 'wait' && step?.waitDaysMax != null) {
        waitUntil = DateTime.now().add(Duration(days: step!.waitDaysMax!)).toIso8601String();
      }

      final result = await ref.read(progressProvider.notifier).completeStep(
            widget.questId,
            widget.id,
            waitUntil: waitUntil,
          );
      await ref.read(questProvider.notifier).refreshQuest(widget.questId);

      if (mounted) {
        if (result.isQuestComplete) {
          context.go('/reward/${widget.questId}');
        } else {
          context.pop();
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.toString().replaceFirst('Exception: ', ''))),
        );
      }
    } finally {
      if (mounted) setState(() => _completing = false);
    }
  }
}
