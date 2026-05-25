import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import  User  from "@/models/User";
import  Course  from "@/models/Course";
import { Lesson } from "@/models/Lesson";
import { Article } from "@/models/Article";
import { UploadedContent } from "@/models/UploadedContent";
import { ChunkEmbedding } from "@/models/ChunkEmbedding";
import { ChatHistory } from "@/models/ChatHistory";
import { Payment } from "@/models/Payment";

export async function GET(req: Request) {
  try {
    const role = req.headers.get("x-user-role");
    if (role !== "admin") {
      return NextResponse.json({ error: "Access forbidden. Admin role required." }, { status: 403 });
    }

    await connectToDatabase();

    // 1. Gather all system statistics concurrently!
    const [
      totalUsers,
      totalPremiumUsers,
      totalCourses,
      totalLessons,
      totalArticles,
      totalMaterials,
      totalChunks,
      totalDoubtsRecords,
      completedPayments,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ subscriptionStatus: "premium" }),
      Course.countDocuments(),
      Lesson.countDocuments(),
      Article.countDocuments(),
      UploadedContent.countDocuments(),
      ChunkEmbedding.countDocuments(),
      ChatHistory.countDocuments(),
      Payment.find({ status: "completed" }),
    ]);

    // Calculate revenue (paise/amount is INR stored directly, let's sum it up)
    const totalEarnings = completedPayments.reduce((acc, pay) => acc + pay.amount, 0);

    // 2. Fetch recent activity feeds
    const [
      recentPayments,
      recentMaterials,
      recentChats,
    ] = await Promise.all([
      Payment.find({})
        .populate("userId", "name email")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      UploadedContent.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      ChatHistory.find({})
        .populate("userId", "name email")
        .sort({ updatedAt: -1 })
        .limit(5)
        .lean(),
    ]);

    // Format recent chats/doubts cleanly for dashboard activity charts
    const recentDoubts = recentChats.map((chat: any) => {
      const lastMsg = chat.messages[chat.messages.length - 1];
      const firstMsg = chat.messages[0];
      return {
        id: chat._id,
        conversationId: chat.conversationId,
        studentName: chat.userId?.name || "Student",
        studentEmail: chat.userId?.email || "",
        questionPreview: firstMsg ? firstMsg.text.substring(0, 50) + "..." : "Empty query",
        lastMessage: lastMsg ? lastMsg.text.substring(0, 50) + "..." : "",
        timestamp: chat.updatedAt,
      };
    });

    return NextResponse.json({
      stats: {
        totalUsers,
        totalPremiumUsers,
        totalCourses,
        totalLessons,
        totalArticles,
        totalMaterials,
        totalChunks,
        totalDoubtsRecords,
        totalEarnings,
      },
      recentPayments,
      recentMaterials,
      recentDoubts,
    });

  } catch (error: any) {
    console.error("Failed to load dashboard analytics:", error);
    return NextResponse.json({ error: error.message || "Failed to load dashboard statistics." }, { status: 500 });
  }
}

// DELETE /api/admin/analytics - Clear a material or chunks (useful for knowledge management)
export async function DELETE(req: Request) {
  try {
    const role = req.headers.get("x-user-role");
    if (role !== "admin") {
      return NextResponse.json({ error: "Access forbidden. Admin role required." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const materialId = searchParams.get("materialId");

    await connectToDatabase();

    if (materialId) {
      // Delete document metadata and its associated vector chunks
      await Promise.all([
        UploadedContent.findByIdAndDelete(materialId),
        ChunkEmbedding.deleteMany({ documentId: materialId }),
      ]);
      return NextResponse.json({ message: "Successfully deleted material and purged all vector embeddings." });
    }

    return NextResponse.json({ error: "Please provide a valid materialId." }, { status: 400 });

  } catch (error: any) {
    console.error("Purging material failure:", error);
    return NextResponse.json({ error: "Failed to delete knowledge base material." }, { status: 500 });
  }
}
