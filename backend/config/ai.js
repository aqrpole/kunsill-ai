// ai.js
// swappable Ollama / Azure OpenAI client

import OpenAI, { AzureOpenAI } from "openai";

const isAzure = process.env.AI_PROVIDER === "azure";

export const ai = isAzure
  ? new AzureOpenAI({
      endpoint: process.env.AZURE_OPENAI_ENDPOINT,
      apiKey: process.env.AZURE_OPENAI_API_KEY,
      deployment: process.env.AZURE_OPENAI_DEPLOYMENT,
      apiVersion: process.env.AZURE_OPENAI_API_VERSION || "2025-01-01-preview",
    })
  : new OpenAI({
      baseURL: process.env.OLLAMA_BASE_URL || "http://localhost:11434/v1",
      apiKey: "ollama",
    });

export const AI_MODEL = isAzure
  ? process.env.AZURE_OPENAI_DEPLOYMENT
  : process.env.AI_MODEL || "qwen2.5:1.5b";
