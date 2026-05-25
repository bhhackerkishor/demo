import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Lesson } from "@/models/Lesson";
import  Course  from "@/models/Course";
import { getAuthUser } from "@/utils/getAuthUser";
import {
  chunkText,
} from "@/utils/pdfExtractor";
import { ChunkEmbedding } from "@/models/ChunkEmbedding";

import { generateEmbedding } from "@/services/aiService";
export async function POST(req: Request) {
  try {
     const authUser = await getAuthUser();
    console.log(authUser)

    if (!authUser) {
      return NextResponse.json(
        { error: "Access denied. Unauthorized." },
        { status: 401 }
      );
    }
    if (authUser.role !== "admin") {
          return NextResponse.json({ error: "Access forbidden. Admin role required." }, { status: 403 });
        }

    

    const { courseId, title, content, videoUrl, isFreePreview, duration } = await req.json();

    if (!courseId || !title) {
      return NextResponse.json({ error: "Missing required fields: courseId or title." }, { status: 400 });
    }

    await connectToDatabase();

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return NextResponse.json({ error: "Parent course not found." }, { status: 404 });
    }

    // Create lesson
    const newLesson = await Lesson.create({
      courseId,
      title,
      content: content || "",
      videoUrl: videoUrl || "",
      isFreePreview: isFreePreview || false,
      duration: duration || 10,
    });
    if (content && content.trim().length > 20) {
  console.log("📘 Embedding lesson content...");

  const chunks = chunkText(content, 800, 150);

  for (let i = 0; i < chunks.length; i++) {
    try {
      const embedding =
        await generateEmbedding(chunks[i]);

      await ChunkEmbedding.create({

  courseId,
  lessonId: newLesson._id,
  text: chunks[i],
  embedding,

  metadata: {
    contentType: "lesson",
    chunkIndex: i,
    courseId,
    lessonTitle: title,
  },
});
    } catch (err) {
      console.error(
        `Lesson chunk ${i} failed`,
        err
      );
    }
  }

  console.log(
    `✅ Embedded ${chunks.length} lesson chunks`
  );
}

    // Link lesson to course
    course.lessons.push(newLesson._id);
    await course.save();

    return NextResponse.json({ message: "Lesson added successfully.", lesson: newLesson }, { status: 201 });
  } catch (error: any) {
    console.error("Lesson creation failed:", error);
    return NextResponse.json({ error: error.message || "Failed to create lesson." }, { status: 500 });
  }
}
