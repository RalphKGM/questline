import OpenAI from "openai";

const client = new OpenAI({
  baseURL: process.env.GITHUB_MODELS_ENDPOINT,
  apiKey: process.env.GITHUB_TOKEN,
});

export async function generateWithGithubModels(
  systemPrompt: string,
  userPrompt: string,
  temperature = 0.3
): Promise<string> {
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error("No response from GitHub Models");
  return content;
}
