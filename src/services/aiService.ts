import { ai, isAiMockMode } from "@/lib/gemini";
import { ChunkEmbedding, IChunkEmbedding } from "@/models/ChunkEmbedding";

// In-memory query embedding cache map to minimize API charges and latency
const embeddingCache = new Map<string, number[]>();

/**
 * Compute Jaccard Similarity index between two text blocks to detect duplicate overlaps.
 */
export function calculateJaccardIndex(textA: string, textB: string): number {
  const wordsA = new Set(textA.toLowerCase().split(/\s+/).filter(w => w.length > 2));
  const wordsB = new Set(textB.toLowerCase().split(/\s+/).filter(w => w.length > 2));
  
  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  const intersection = new Set([...wordsA].filter(x => wordsB.has(x)));
  const union = new Set([...wordsA, ...wordsB]);

  return intersection.size / union.size;
}

/**
 * Deduplicates retrieved text contexts to expand token window capacity.
 * Removes redundant chunks sharing > 60% overlap.
 */
export function deduplicateContexts(contexts: any[], overlapLimit: number = 0.60): any[] {
  const pruned: any[] = [];
  
  for (const chunk of contexts) {
    const isDuplicate = pruned.some(
      (existing) => calculateJaccardIndex(existing.text, chunk.text) > overlapLimit
    );
    
    if (!isDuplicate) {
      pruned.push(chunk);
    } else {
      console.log(`✂️ [RAG Deduplicator] Pruned redundant chunk overlap: "${chunk.text.substring(0, 35)}..."`);
    }
  }
  
  return pruned;
}

/**
 * Generate Cosine Similarity score between two float arrays.
 */
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Generate 768-dimension vector embedding utilizing embedding-001 or text-embedding-004.
 * Uses query caching to maximize response times.
 */
export async function generateEmbedding(text: string): Promise<number[]> {
  const normalizedText = text.trim().toLowerCase();
  console.log("works",normalizedText);
  
  // 1. Check in-memory Cache
  if (embeddingCache.has(normalizedText)) {
    console.log("⚡ [Embedding Cache] Cache hit! Retrieved embedding instantly.");
    return embeddingCache.get(normalizedText)!;
  }

  if (isAiMockMode) {
    const vector = Array.from({ length: 768 }, (_, i) => {
      const charCode = text.charCodeAt(i % text.length) || 1;
      return Math.sin(charCode + i) * 0.1;
    });
    // Cache simulated vectors
    embeddingCache.set(normalizedText, vector);
    return vector;
  }

  try {
      const response = await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: text,
    });

    const values = response.embeddings?.[0]?.values;

    if (!values) {
      throw new Error("Invalid embedding response from Gemini.");
    }

    embeddingCache.set(normalizedText, values);

    return values;

   
  } catch (error) {
    console.error("Gemini Embedding error:", error);
    throw error;
  }
}

/**
 * Dual-Mode Vector Similarity Search.
 * Index names defaults to 'vector_index' inside Atlas setups.
 */
export async function vectorSearch(queryVector: number[], limit: number = 6): Promise<any[]> {
  // 1. Try MongoDB Atlas Vector Search
  try {
    const atlasResults = await ChunkEmbedding.aggregate([
      {
        $vectorSearch: {
          index: "vector_index",
          path: "embedding",
          queryVector: queryVector,
          numCandidates: limit * 15,
          limit: limit,
        },
      },
    ]);

    if (atlasResults && atlasResults.length > 0) {
      console.log("⚡ [AI Service] Retrieved context via MongoDB Atlas Vector Search.");
      return atlasResults;
    }
  } catch (err: any) {
    // Local community DB fallback triggers next
  }

  // 2. High-Performance Local Fallback: Fetch all chunks, compute similarity score
  const allChunks = await ChunkEmbedding.find({}).lean();
  if (allChunks.length === 0) {
    return [];
  }

  const resultsWithScore = allChunks.map((chunk: any) => {
    const similarity = cosineSimilarity(queryVector, chunk.embedding);
    return {
      ...chunk,
      similarity,
    };
  });

  // Sort similarity descending
  resultsWithScore.sort((a, b) => b.similarity - a.similarity);

  return resultsWithScore.slice(0, limit);
}

/**
 * Generates responses restricted strictly to the RAG context block.
 */
export async function generateStrictAnswer(
  query: string, 
  contexts: any[],
  customPromptInstructions?: string
): Promise<{ text: string; sources: any[] }> {
  
  // Deduplicate context chunks using Jaccard Similarity overlap pruner!
  const uniqueContexts = deduplicateContexts(contexts, 0.55);

  if (uniqueContexts.length === 0) {
    return {
      text: "I couldn't find the answer in the uploaded educational materials.",
      sources: []
    };
  }

  // Compile prompt context
  const contextText = uniqueContexts
    .map((c, i) => `[Source ${i + 1}]: "${c.metadata?.docTitle}" (Page ${c.metadata?.pageNumber || "N/A"})\nContent: ${c.text}\n`)
    .join("\n---\n");

  const systemInstructions = customPromptInstructions || 
    "You are a premium, highly precise AI study assistant trained strictly on course materials.\n" +
    "Your primary goal is to help students resolve doubts. However, you must follow these rules strictly:\n" +
    "1. Answer the question using ONLY the provided Source Contexts. Do NOT use any external or generic knowledge.\n" +
    "2. If the contexts do not contain enough information to answer the question, respond EXACTLY with: 'I couldn't find the answer in the uploaded educational materials.' and nothing else.\n" +
    "3. Keep your language clear, premium, and structured using markdown.\n" +
    "4. Cite your sources by appending references (e.g. [Source X]) at the end of statements where appropriate.";

  const fullPrompt = `System Instructions:\n${systemInstructions}\n\n` +
    `Provided Source Contexts:\n${contextText}\n\n` +
    `Student Question: "${query}"\n\n` +
    `Provide your strict answer below:`;

  if (isAiMockMode) {
    const matches = uniqueContexts.filter(c => c.similarity === undefined || c.similarity > 0.1);
    if (matches.length === 0) {
      return {
        text: "I couldn't find the answer in the uploaded educational materials.",
        sources: []
      };
    }
    
    const text = `### Reviewing Uploaded Educational Materials\n\n` +
      `Based on the course materials in **${matches[0].metadata?.docTitle}**, here is what we know:\n\n` +
      `* "${matches[0].text.substring(0, 180)}..." [Source 1]\n\n` +
      `If you need more details about this topic, please review page ${matches[0].metadata?.pageNumber || "1"} of the reference document.`;
      
    const sources = matches.map(m => ({
      docTitle: m.metadata?.docTitle || "Syllabus Core",
      pageNumber: m.metadata?.pageNumber,
      chunkSnippet: m.text.substring(0, 120) + "..."
    }));

    return { text, sources };
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: fullPrompt,
    });

    const textAnswer = response.text || "I couldn't find the answer in the uploaded educational materials.";
    const sources = uniqueContexts.map(c => ({
      docTitle: c.metadata?.docTitle || "Uploaded Material",
      pageNumber: c.metadata?.pageNumber,
      chunkSnippet: c.text.substring(0, 120) + "..."
    }));

    return {
      text: textAnswer,
      sources
    };
  } catch (error) {
    console.error("Gemini content generation failed:", error);
    return {
      text: "I encountered an error communicating with the AI service. Please try again later.",
      sources: []
    };
  }
}
