import "dotenv/config";

export const triageConfig = Object.freeze({
	aiMockMode            : process.env.AI_MOCK_MODE === "true",
	aiBaseUrl             : process.env.AI_BASE_URL || "http://127.0.0.1:11434/v1",
	aiApiKey              : process.env.AI_API_KEY || "ollama",
	aiChatModel           : process.env.AI_CHAT_MODEL || "llama3.1",
	embeddingModel        : process.env.EMBEDDING_MODEL || "nomic-embed-text",
	embeddingDimensions   : Number (process.env.EMBEDDING_DIMENSIONS || 768),
	knowledgeApiUrl       : process.env.KNOWLEDGE_API_URL || "http://127.0.0.1:4100",
	duplicateLookbackDays : Number (process.env.DUPLICATE_LOOKBACK_DAYS || 14),
	duplicateThreshold    : Number (process.env.DUPLICATE_THRESHOLD || 0.85),
	faqConfidenceThreshold: Number (process.env.FAQ_CONFIDENCE_THRESHOLD || 0.8),
	workerPollMs          : Number (process.env.WORKER_POLL_MS || 2000),
	leaseTimeoutMinutes   : Number (process.env.WORKER_LEASE_MINUTES || 2),
	maxRetries            : Number (process.env.WORKER_MAX_RETRIES || 3),
});
