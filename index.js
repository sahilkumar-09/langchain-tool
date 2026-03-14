import dotenv from "dotenv";
dotenv.config();

import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";
import { sendEmail } from "./mail.service.js";
import * as z from "zod";

import { ChatMistralAI } from "@langchain/mistralai";
import { HumanMessage, tool, createAgent, SystemMessage } from "langchain";

const emailTool = tool(sendEmail, {
  name: "emailTool",
  description: "Use this tool to send email to any person",
  schema: z.object({
    to: z.string().describe("The recipient's email address"),
    html: z.string().describe("The html content of the email"),
    subject: z.string().describe("The subject of the email"),
  }),
});

const rl = readline.createInterface({ input, output });

const model = new ChatMistralAI({
  model: "mistral-large-latest",
  temperature: 0,
  apiKey: process.env.MISTRAL_API_KEY,
});

const agent = createAgent({
  model,
  tools: [emailTool],
});

const messages = [
  new SystemMessage("You are an assistant that sends emails using tools")
];

while (true) {
  const userInput = await rl.question("You: ");

  messages.push(new HumanMessage(userInput));

  if (userInput.toLowerCase() === "exit") {
    rl.close();
    break;
  }

  const response = await agent.invoke({messages:messages});

  messages.push(response);

  console.log(response.content)
}
