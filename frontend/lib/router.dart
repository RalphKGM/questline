import 'package:go_router/go_router.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import '../screens/auth/login_screen.dart';
import '../screens/tabs/main_tabs.dart';
import '../screens/quest/quest_screen.dart';
import '../screens/step/step_screen.dart';
import '../screens/reward/reward_screen.dart';

final router = GoRouter(
  initialLocation: '/',
  redirect: (context, state) {
    final session = Supabase.instance.client.auth.currentSession;
    final isAuth = session != null;
    final isLoginRoute = state.matchedLocation == '/login';

    if (!isAuth && !isLoginRoute) return '/login';
    if (isAuth && isLoginRoute) return '/';
    return null;
  },
  routes: [
    GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
    GoRoute(path: '/', builder: (_, __) => const MainTabs()),
    GoRoute(
      path: '/quest/:id',
      builder: (_, state) => QuestScreen(id: state.pathParameters['id']!),
    ),
    GoRoute(
      path: '/step/:id',
      builder: (_, state) => StepScreen(
        id: state.pathParameters['id']!,
        questId: state.uri.queryParameters['questId']!,
      ),
    ),
    GoRoute(
      path: '/reward/:questId',
      builder: (_, state) => RewardScreen(questId: state.pathParameters['questId']!),
    ),
  ],
);
