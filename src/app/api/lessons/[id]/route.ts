import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";

import { Lesson } from "@/models/Lesson";
import  Course  from "@/models/Course";
import { ChunkEmbedding } from "@/models/ChunkEmbedding";

import { getAuthUser } from "@/utils/getAuthUser";

import { chunkText } from "@/utils/pdfExtractor";
import { generateEmbedding } from "@/services/aiService";

// ===============================
// PUT - UPDATE LESSON
// ===============================
export async function PUT(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params;

  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return NextResponse.json(
        { error: "Access denied. Unauthorized." },
        { status: 401 }
      );
    }
    if (authUser.role !== "admin") {
      return NextResponse.json({ error: "Access forbidden. Admin role required." }, { status: 403 });
    }
    const { id } = params;

    const updates = await req.json();

    await connectToDatabase();

    // 1. Update lesson
    const lesson = await Lesson.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    );

    if (!lesson) {
      return NextResponse.json(
        { error: "Lesson capsule not found." },
        { status: 404 }
      );
    }

    // ===============================
    // REGENERATE RAG EMBEDDINGS
    // ===============================

    // 2. Delete old lesson embeddings
    await ChunkEmbedding.deleteMany({
      lessonId: lesson._id,
    });

    console.log("🗑️ Old lesson embeddings removed");

    // 3. Chunk updated lesson content
    const chunks = chunkText(
      lesson.content || "",
      800,
      150
    );

    console.log(`✂️ Rechunked into ${chunks.length} chunks`);

    // 4. Generate fresh embeddings
    for (let i = 0; i < chunks.length; i++) {
      try {
        console.log(
          `🧠 Generating embedding for lesson chunk ${i}`
        );

        const embedding =
          await generateEmbedding(chunks[i]);

        await ChunkEmbedding.create({
          
          lessonId: lesson._id,

          courseId: lesson.courseId,

          text: chunks[i],

          embedding,

          metadata: {
            contentType: "lesson",
            chunkIndex: i,
            lessonTitle: lesson.title,
          },
        });

        console.log(
          `✅ Stored lesson chunk ${i}`
        );
      } catch (err) {
        console.error(
          `❌ Failed lesson chunk ${i}`,
          err
        );
      }
    }

    return NextResponse.json({
      message:
        "Lesson updated successfully with regenerated embeddings.",
      lesson,
    });
  } catch (error: any) {
    console.error(
      "Failed to update lesson:",
      error
    );

    return NextResponse.json(
      {
        error:
          error.message ||
          "Failed to update lesson.",
      },
      { status: 500 }
    );
  }
}

// ===============================
// DELETE - DELETE LESSON
// ===============================
export async function DELETE(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params;

  try {
    const authUser = await getAuthUser();

    if (!authUser) {
      return NextResponse.json(
        { error: "Access denied. Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = params;

    await connectToDatabase();

    const lesson = await Lesson.findById(id);

    if (!lesson) {
      return NextResponse.json(
        { error: "Lesson capsule not found." },
        { status: 404 }
      );
    }

    const parentCourseId = lesson.courseId;

    // 1. Remove lesson from course
    if (parentCourseId) {
      await Course.findByIdAndUpdate(
        parentCourseId,
        {
          $pull: { lessons: id },
        }
      );
    }

    // 2. Delete lesson embeddings
    await ChunkEmbedding.deleteMany({
      lessonId: lesson._id,
    });

    console.log(
      "🗑️ Purged lesson vector embeddings"
    );

    // 3. Delete lesson
    await Lesson.deleteOne({
      _id: id,
    });

    console.log(
      `🗑️ Purged lesson: ${lesson.title}`
    );

    return NextResponse.json({
      message:
        "Lesson and embeddings deleted successfully.",
    });
  } catch (error: any) {
    console.error(
      "Failed to delete lesson:",
      error
    );

    return NextResponse.json(
      {
        error:
          error.message ||
          "Failed to delete lesson.",
      },
      { status: 500 }
    );
  }
}