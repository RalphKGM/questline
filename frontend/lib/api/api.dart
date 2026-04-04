import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:flutter_dotenv/flutter_dotenv.dart';
import '../models/models.dart';

String get _baseUrl => dotenv.env['API_URL'] ?? 'http://10.0.2.2:3000/api';

Future<Map<String, String>> _authHeaders() async {
  final session = Supabase.instance.client.auth.currentSession;
  if (session == null) throw Exception('Not authenticated');
  return {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ${session.accessToken}',
  };
}

Future<dynamic> _apiFetch(String path, {String method = 'GET', Object? body}) async {
  final headers = await _authHeaders();
  final uri = Uri.parse('$_baseUrl$path');
  http.Response res;

  switch (method) {
    case 'POST':
      res = await http.post(uri, headers: headers, body: jsonEncode(body));
      break;
    case 'DELETE':
      res = await http.delete(uri, headers: headers);
      break;
    default:
      res = await http.get(uri, headers: headers);
  }

  final json = jsonDecode(res.body);
  if (json['success'] != true) throw Exception(json['error'] ?? 'API error');
  return json['data'];
}

// Quest API
class QuestApi {
  static Future<Quest> generate(String input) async {
    final data = await _apiFetch('/quests/generate', method: 'POST', body: {'input': input});
    return Quest.fromJson(data);
  }

  static Future<List<Quest>> list() async {
    final data = await _apiFetch('/quests') as List;
    return data.map((q) => Quest.fromJson(q)).toList();
  }

  static Future<Quest> get(String id) async {
    final data = await _apiFetch('/quests/$id');
    return Quest.fromJson(data);
  }

  static Future<List<AvailableProcess>> available() async {
    final data = await _apiFetch('/quests/available') as List;
    return data.map((p) => AvailableProcess.fromJson(p)).toList();
  }

  static Future<void> delete(String id) async {
    await _apiFetch('/quests/$id', method: 'DELETE');
  }
}

// Progress API
class ProgressApi {
  static Future<UserProgress> get(String questId) async {
    final data = await _apiFetch('/progress/$questId');
    return UserProgress.fromJson(data);
  }

  static Future<CompleteStepResult> completeStep(
    String questId,
    String stepId, {
    String? waitUntil,
  }) async {
    final data = await _apiFetch(
      '/progress/$questId/complete-step',
      method: 'POST',
      body: {'step_id': stepId, if (waitUntil != null) 'wait_until': waitUntil},
    );
    return CompleteStepResult.fromJson(data);
  }
}

// Locations API
class LocationsApi {
  static Future<List<NearbyPlace>> nearby(
    String query,
    double lat,
    double lng, {
    int? radius,
  }) async {
    final params = {'q': query, 'lat': '$lat', 'lng': '$lng', if (radius != null) 'radius': '$radius'};
    final queryString = Uri(queryParameters: params).query;
    final data = await _apiFetch('/locations/nearby?$queryString') as List;
    return data.map((p) => NearbyPlace.fromJson(p)).toList();
  }

  static Future<NearbyPlace> placeDetails(String placeId) async {
    final data = await _apiFetch('/locations/place/$placeId');
    return NearbyPlace.fromJson(data);
  }
}
