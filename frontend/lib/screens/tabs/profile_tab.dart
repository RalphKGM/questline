import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../../constants/app_colors.dart';
import '../../store/providers.dart';

class ProfileTab extends ConsumerWidget {
  const ProfileTab({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(questProvider);
    final completed = state.quests.where((q) => q.isCompleted).toList();
    final active = state.quests.where((q) => !q.isCompleted).length;
    final totalSteps = state.quests.fold(0, (a, q) => a + q.completedSteps);

    return SafeArea(
      child: Column(children: [
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
          decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.border))),
          child: const Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('ADVENTURER PROFILE',
                style: TextStyle(fontSize: 11, color: AppColors.textMuted, letterSpacing: 1)),
            SizedBox(height: 2),
            Text('Your Stats',
                style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: AppColors.textPrimary)),
          ]),
        ),

        Padding(
          padding: const EdgeInsets.all(20),
          child: Row(children: [
            _statCard('$active', 'Active Quests', AppColors.gold),
            const SizedBox(width: 10),
            _statCard('${completed.length}', 'Completed', AppColors.teal),
            const SizedBox(width: 10),
            _statCard('$totalSteps', 'Steps Done', AppColors.blue),
          ]),
        ),

        if (completed.isNotEmpty) ...[
          Container(
            width: double.infinity,
            padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
            decoration: const BoxDecoration(border: Border(top: BorderSide(color: AppColors.border))),
            child: const Text('REWARDS EARNED',
                style: TextStyle(fontSize: 11, color: AppColors.textMuted, letterSpacing: 1)),
          ),
          ...completed
              .where((q) => q.questRewards.isNotEmpty)
              .map((q) => Container(
                    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                    decoration: const BoxDecoration(
                        border: Border(bottom: BorderSide(color: AppColors.border))),
                    child: Row(children: [
                      Container(
                          width: 8,
                          height: 8,
                          decoration: BoxDecoration(
                              color: tierConfigs[q.tier]?.color ?? AppColors.gold,
                              shape: BoxShape.circle)),
                      const SizedBox(width: 10),
                      Expanded(
                          child: Text(q.questRewards.first.title,
                              style: const TextStyle(fontSize: 14, color: AppColors.textPrimary))),
                      const Icon(Icons.check_circle, size: 14, color: AppColors.teal),
                    ]),
                  )),
        ],

        const Spacer(),

        Container(
          decoration: const BoxDecoration(border: Border(top: BorderSide(color: AppColors.border))),
          child: TextButton.icon(
            onPressed: () async {
              final confirm = await showDialog<bool>(
                context: context,
                builder: (_) => AlertDialog(
                  backgroundColor: AppColors.surface,
                  title: const Text('Sign Out', style: TextStyle(color: AppColors.textPrimary)),
                  content: const Text('Are you sure?',
                      style: TextStyle(color: AppColors.textSecondary)),
                  actions: [
                    TextButton(
                        onPressed: () => Navigator.pop(context, false),
                        child: const Text('Cancel')),
                    TextButton(
                        onPressed: () => Navigator.pop(context, true),
                        child: const Text('Sign Out',
                            style: TextStyle(color: AppColors.red))),
                  ],
                ),
              );
              if (confirm == true) {
                await Supabase.instance.client.auth.signOut();
                if (context.mounted) context.go('/login');
              }
            },
            icon: const Icon(Icons.logout, color: AppColors.red),
            label: const Text('Sign Out', style: TextStyle(color: AppColors.red, fontSize: 15)),
            style: TextButton.styleFrom(
              padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 16),
              alignment: Alignment.centerLeft,
            ),
          ),
        ),
      ]),
    );
  }

  Widget _statCard(String value, String label, Color color) => Expanded(
        child: Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: AppColors.border),
          ),
          child: Column(children: [
            Text(value,
                style: TextStyle(fontSize: 28, fontWeight: FontWeight.w700, color: color)),
            const SizedBox(height: 4),
            Text(label.toUpperCase(),
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 10, color: AppColors.textMuted, letterSpacing: 0.8)),
          ]),
        ),
      );
}
