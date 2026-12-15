import OpenAI           from "openai";
import { triageConfig } from "../config/triageConfig.js";
import {
  logStageInput,
  logStageOutput,
  logStageError, }      from "../utils/stageLogger.js";
const AI_TIMEOUT_MS = Number (process.env.AI_INFERENCE_TIMEOUT_MS || 120000);

const embedClient = new OpenAI({
	baseURL: triageConfig.aiBaseUrl,
	apiKey: triageConfig.aiApiKey,
	timeout: AI_TIMEOUT_MS,
	maxRetries: 0, // Critical: stops silent 10–30 min retry hangs on Ollama
});

function buildDeterministicMockVector(text, dimensions) {
  const vec = new Array(dimensions).fill(0);
  const tokens = (text || "").toLowerCase().split(/\W+/).filter(Boolean);
  for (const token of tokens) {
    let hash = 2166136261;
    for (let i = 0; i < token.length; i += 1) {
      hash ^= token.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const idx = Math.abs(hash) % dimensions;
    vec[idx] += 1;
  }
  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vec.map((v) => Number((v / norm).toFixed(6)));
}

export async function generateCaseEmbedding(message) {
  logStageInput("caseEmbeddingService.generateCaseEmbedding", {
    model: triageConfig.embeddingModel,
    mockMode: triageConfig.aiMockMode,
    messagePreview: (message || "").slice(0, 120),
  });

  if (triageConfig.aiMockMode) {
    const mockVector = buildDeterministicMockVector(
      message,
      triageConfig.embeddingDimensions
    );
    logStageOutput("caseEmbeddingService.generateCaseEmbedding", {
      source: "MOCK_VECTOR",
      embedding: mockVector,
    });
    return mockVector;
  }

  try {
    const response = await embedClient.embeddings.create({
      model: triageConfig.embeddingModel,
      input: message,
    });
    const embedding = response.data[0].embedding;
    logStageOutput("caseEmbeddingService.generateCaseEmbedding", {
      source: triageConfig.embeddingModel,
      embedding,
    });
    return embedding;
  } catch (err) {
    logStageError("caseEmbeddingService.generateCaseEmbedding", err);
    throw err;
  }
}
