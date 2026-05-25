import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { ChatHistory } from "@/models/ChatHistory";
import { getAuthUser } from "@/utils/getAuthUser";
export async function GET(req: Request) {
  try {
    
   const authUser = await getAuthUser();
       console.log(authUser)
   
       if (!authUser) {
         return NextResponse.json(
           { error: "Access denied. Unauthorized." },
           { status: 401 }
         );
       }
    const userId=authUser.userId;
    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get("conversationId");

    await connectToDatabase();

    if (conversationId) {
      // Retrieve a specific conversation thread
      const conversation = await ChatHistory.findOne({ userId, conversationId });
      if (!conversation) {
        return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
      }
      return NextResponse.json({ messages: conversation.messages });
    }

    // Retrieve all conversations overview
    const conversations = await ChatHistory.find({ userId })
      .select("conversationId messages.text messages.timestamp updatedAt")
      .sort({ updatedAt: -1 });

    const formattedList = conversations.map((conv) => {
      const lastMessage = conv.messages[conv.messages.length - 1];
      const firstMessage = conv.messages[0];
      return {
        conversationId: conv.conversationId,
        preview: firstMessage ? firstMessage.text.substring(0, 60) + "..." : "Empty Conversation",
        lastMessageTime: lastMessage ? lastMessage.timestamp : conv.updatedAt,
        updatedAt: conv.updatedAt,
      };
    });

    return NextResponse.json({ conversations: formattedList });

  } catch (error: any) {
    console.error("Fetch Conversations Error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred loading your chat history." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const userId = req.headers.get("x-user-id");
    if (!userId) {
      return NextResponse.json({ error: "Access denied. Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const conversationId = searchParams.get("conversationId");

    await connectToDatabase();

    if (conversationId) {
      await ChatHistory.deleteOne({ userId, conversationId });
      return NextResponse.json({ message: "Conversation deleted successfully." });
    }

    // Delete all conversations
    await ChatHistory.deleteMany({ userId });
    return NextResponse.json({ message: "All conversations deleted successfully." });

  } catch (error: any) {
    console.error("Delete Conversations Error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred deleting conversations." },
      { status: 500 }
    );
  }
}
