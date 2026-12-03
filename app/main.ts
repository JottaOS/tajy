import OpenAI from "openai";
import { TOOLS } from "./tools";
import { readdir, readFile } from "node:fs/promises";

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

  /**
   * 
   *  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": null,
        "tool_calls": [
          {
            "id": "call_abc123",
            "type": "function",
            "function": {
              "name": "Read",
              "arguments": "{\"file_path\": \"/path/to/file.txt\"}"
            }
          }
        ]
      },
      "finish_reason": "tool_calls"
    }
  ]
   */

  const { message } = response.choices[0];
  if (!message.tool_calls) {
    console.log(message.content);
    return;
  }

  // print tool call
  const toolCall = message.tool_calls[0];
  if (toolCall.type !== "function") {
    return "Custom toolcalls not implemented yet.";
  }

  if (toolCall.function.name !== "Read") {
    return `Toolcall function "${toolCall.function.name}" not implemented yet.`;
  }

  const args: { file_path: string } = JSON.parse(toolCall.function.arguments);

  try {
    const contents = await readFile(args.file_path, "utf-8");
    const files = await readdir('/tmp/workspace-pineapple-450/')
    console.log({ args, contents, files })
    return contents;
  } catch (err) {
    console.error("Error reading file: ", err);
    throw err;
  }
}

main();
