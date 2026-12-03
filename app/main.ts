import OpenAI from "openai";
import { TOOLS, runTool } from "./tools";

async function main() {
  const [, , flag, prompt] = process.argv;
  // CodeCrafters sets OPENROUTER_API_KEY and OPENROUTER_BASE_URL when it runs your tests.
  // To run your program locally, set OPENROUTER_API_KEY to your own OpenRouter key.
  const apiKey = process.env.OPENROUTER_API_KEY;
  const baseURL =
    process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";
  // CodeCrafters sets OPENROUTER_MODEL to anthropic/claude-haiku-4.5 when it runs your tests. Locally, you can set it to any model.
  const model = process.env.OPENROUTER_MODEL ?? "anthropic/claude-haiku-4.5";

  if (!apiKey) {
    throw new Error(
      "OPENROUTER_API_KEY is not set. CodeCrafters sets it when you run `codecrafters test` or `codecrafters submit`. To run your program directly, set it to your own OpenRouter key.",
    );
  }
  if (flag !== "-p" || !prompt) {
    throw new Error("error: -p flag is required");
  }

  const client = new OpenAI({
    apiKey: apiKey,
    baseURL: baseURL,
  });

  const response = await client.chat.completions.create({
    model: model,
    messages: [{ role: "user", content: prompt }],
    tools: TOOLS,
  });

  if (!response.choices || response.choices.length === 0) {
    throw new Error("no choices in response");
  }

  const { message } = response.choices[0];
  if (!message.tool_calls) {
    console.log(message.content);
    return;
  }

  const toolCall = message.tool_calls[0];
  if (toolCall.type !== "function") {
    throw new Error("Custom toolcalls not implemented yet.");
  }

  try {
    const result = await runTool(toolCall.function.name, toolCall.function.arguments);
    console.log(result);
  } catch (err) {
    console.error(`Error running tool "${toolCall.function.name}": `, err);
    throw err;
  }
}

main();
