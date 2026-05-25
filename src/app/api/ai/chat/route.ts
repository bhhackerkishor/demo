import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ChatHistory } from "@/models/ChatHistory";
import { generateEmbedding, vectorSearch, generateStrictAnswer } from "@/services/aiService";
import { checkRateLimit } from "@/utils/rateLimiter";
import { sanitizeInput } from "@/utils/XssShield";
import { getAuthUser } from "@/utils/getAuthUser";
export async function POST(req: Request) {
  try {
    // 1. IP-Based Rate Limiting Check
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    if (checkRateLimit(clientIp, 15, 60000)) {
      return NextResponse.json(
        { error: "Too many doubts sent. Please throttle your queries and try again in a minute." },
        { status: 429 }
      );
    }

    // 2. Authentication verify
    const authUser = await getAuthUser();
    

    if (!authUser) {
      return NextResponse.json(
        { error: "Access denied. Unauthorized." },
        { status: 401 }
      );
    }
    const userId=authUser.userId;
   

    const { message, conversationId } = await req.json();

    if (!message || message.trim().length === 0) {
      return NextResponse.json({ error: "Please enter a valid doubt question." }, { status: 400 });
    }

    // 3. Prevent XSS injections
    const sanitizedMsg = sanitizeInput(message);
    const finalConversationId = conversationId || `conv_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

    await connectToDatabase();

    // 4. Generate Embedding (Cache checks nested inside)
    console.log(`🤖 Generating embedding for doubt: "${sanitizedMsg.substring(0, 45)}..."`);
    const queryVector = await generateEmbedding(sanitizedMsg);

    // 5. Dual-Mode Vector retrieval
    const matchingChunks = await vectorSearch(queryVector, 5);
    console.log(`🔍 Found ${matchingChunks.length} matching text chunks.`);

    const validChunks = matchingChunks.filter(c => c.similarity === undefined || c.similarity >= 0.25);

    // 6. Strict RAG Context Solver
    const aiResult = await generateStrictAnswer(sanitizedMsg, validChunks);

    // 7. Save conversation details
    let chatRecord = await ChatHistory.findOne({ conversationId: finalConversationId });

    const userMsg = {
      sender: "user" as const,
      text: sanitizedMsg,
      timestamp: new Date(),
    };

    const aiMsg = {
      sender: "ai" as const,
      text: aiResult.text,
      sources: aiResult.sources,
      timestamp: new Date(),
    };

    if (chatRecord) {
      chatRecord.messages.push(userMsg);
      chatRecord.messages.push(aiMsg);
      await chatRecord.save();
    } else {
      await ChatHistory.create({
        userId,
        conversationId: finalConversationId,
        messages: [userMsg, aiMsg],
      });
    }

    return NextResponse.json({
      conversationId: finalConversationId,
      answer: aiResult.text,
      sources: aiResult.sources,
    });

  } catch (error: any) {
    console.error("RAG Chat Pipeline Failure:", error);
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred processing your doubt." },
      { status: 500 }
    );
  }
}
