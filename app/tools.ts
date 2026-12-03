import type { ChatCompletionFunctionTool } from "openai/resources";
import { readFile } from "node:fs/promises";

type Tool = {
  definition: ChatCompletionFunctionTool;
  run: (args: any) => Promise<string>;
};

const read: Tool = {
  definition: {
    type: "function",
    function: {
      name: "Read",
      description: "Read and return the contents of a file",
      parameters: {
        type: "object",
        properties: {
          file_path: {
            type: "string",
            description: "The path to the file to read",
          },
        },
        required: ["file_path"],
      },
    },
  },
  run: ({ file_path }: { file_path: string }) => readFile(file_path, "utf-8"),
};

const REGISTRY: Record<string, Tool> = {
  [read.definition.function.name]: read,
};

export const TOOLS = Object.values(REGISTRY).map((t) => t.definition);

export async function runTool(name: string, rawArgs: string): Promise<string> {
  const tool = REGISTRY[name];
  if (!tool) throw new Error(`Tool "${name}" not implemented.`);
  return tool.run(JSON.parse(rawArgs));
}
