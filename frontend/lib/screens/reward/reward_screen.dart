import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../constants/app_colors.dart';
import '../../store/providers.dart';

class RewardScreen extends ConsumerStatefulWidget {
  final String questId;
  const RewardScreen({super.key, required this.questId});

  @override
  ConsumerState<RewardScreen> createState() => _RewardScreenState();
}

class _RewardScreenState extends ConsumerState<RewardScreen>
    with SingleTickerProviderStateMixin {
  late AnimationController _ctrl;
  late Animation<double> _scale;
  late Animation<double> _opacity;
  late Animation<double> _glow;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(vsync: this, duration: const Duration(milliseconds: 1800));

    _scale = CurvedAnimation(parent: _ctrl, curve: const Interval(0.1, 0.6, curve: Curves.elasticOut));
    _opacity = CurvedAnimation(parent: _ctrl, curve: const Interval(0.1, 0.5, curve: Curves.easeIn));
    _glow = CurvedAnimation(parent: _ctrl, curve: const Interval(0.6, 1.0, curve: Curves.easeInOut));

    Future.delayed(const Duration(milliseconds: 200), () {
      if (mounted) _ctrl.forward();
    });
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final quest = ref.watch(questProvider).quests.where((q) => q.id == widget.questId).firstOrNull;

    if (quest == null) {
      WidgetsBinding.instance.addPostFrameCallback((_) => context.go('/'));
      return const Scaffold(body: SizedBox());
    }

    final reward = quest.questRewards.isNotEmpty ? quest.questRewards.first : null;
    final tier = tierConfigs[quest.tier];

    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(28),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // Glowing icon
              AnimatedBuilder(
                animation: _glow,
                builder: (_, child) => Opacity(
                  opacity: 0.4 + (_glow.value * 0.6),
                  child: child,
                ),
                child: Container(
                  width: 120,
                  height: 120,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: AppColors.surface,
                    border: Border.all(color: tier?.color ?? AppColors.gold, width: 2),
                  ),
                  child: Icon(Icons.emoji_events, size: 56, color: tier?.color ?? AppColors.gold),
                ),
              ),
              const SizedBox(height: 32),

              // Content
              ScaleTransition(
                scale: _scale,
                child: FadeTransition(
                  opacity: _opacity,
                  child: Column(children: [
                    const Text('QUEST COMPLETE',
                        style: TextStyle(
                            fontSize: 12, color: AppColors.textMuted, letterSpacing: 2)),
                    const SizedBox(height: 10),
                    Text(quest.title,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                            fontSize: 24, fontWeight: FontWeight.w700, color: AppColors.textPrimary, height: 1.3)),
                    const SizedBox(height: 24),

                    if (reward != null)
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: tier?.color ?? AppColors.gold),
                        ),
                        child: Column(children: [
                          const Text('REWARD EARNED',
                              style: TextStyle(
                                  fontSize: 11, color: AppColors.textMuted, letterSpacing: 1)),
                          const SizedBox(height: 8),
                          Text(reward.title,
                              style: TextStyle(
                                  fontSize: 22, fontWeight: FontWeight.w700,
                                  color: tier?.color ?? AppColors.gold)),
                          const SizedBox(height: 6),
                          Text(reward.description,
                              textAlign: TextAlign.center,
                              style: const TextStyle(
                                  fontSize: 13, color: AppColors.textSecondary, height: 1.5)),
                        ]),
                      ),

                    const SizedBox(height: 20),
                    Text(quest.lore,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                            fontSize: 13, color: AppColors.gold, fontStyle: FontStyle.italic, height: 1.6)),
                  ]),
                ),
              ),

              const SizedBox(height: 40),

              SizedBox(
                width: double.infinity,
                child: ElevatedButton.icon(
                  onPressed: () => context.go('/'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: tier?.color ?? AppColors.gold,
                    foregroundColor: AppColors.bg,
                    padding: const EdgeInsets.symmetric(vertical: 16),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  icon: const Icon(Icons.arrow_forward, size: 18),
                  label: const Text('Return to Adventure Log',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
