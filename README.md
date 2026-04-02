# QuestLine

A Genshin Impact-inspired tracker app that gamifies Philippine government document processes.


### Environment Variables

| Variable | Description |
|---|---|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Supabase service role key |
| `GITHUB_TOKEN` | GitHub Personal Access Token (for GitHub Models) |
| `GITHUB_MODELS_ENDPOINT` | `https://models.inference.ai.azure.com` |
| `GOOGLE_PLACES_API_KEY` | Google Places API key |

### GitHub Models Setup

1. Go to [github.com/settings/tokens](https://github.com/settings/tokens)
2. Generate a token with `models:read` scope
3. Paste it as `GITHUB_TOKEN`
4. The endpoint is always `https://models.inference.ai.azure.com`

## App Setup

```bash
cd app
npm install
cp .env.example .env
# Fill in your Supabase anon key and API URL
npx expo start
```

### App Environment Variables

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
EXPO_PUBLIC_API_URL=http://localhost:3000/api
```

## Adding New Government Processes

1. Create a new JSON file in `backend/src/data/`
2. Follow the structure of `sss.json`
3. Import and add it to the `KNOWLEDGE_BASE` array in `questGenerator.ts`
4. The AI will automatically use it when the user's input matches the keywords

## Quest Tiers

| Tier | Color | Examples |
|---|---|---|
| Archon Quest | Gold | SSS ID, Driver's License, Passport |
| Story Quest | Blue | NBI Clearance, PhilHealth, TIN |

## Tech Stack

- **Frontend**: Expo + React Native + Zustand + Expo Router
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL via Supabase
- **AI**: GitHub Models (gpt-4o-mini)
- **Maps**: Google Places API + react-native-maps
- **Auth**: Supabase Auth