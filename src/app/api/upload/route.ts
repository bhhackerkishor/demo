// ======================================
// app/api/upload/route.ts
// ======================================

export const runtime = "nodejs";

import { NextResponse } from "next/server";

import { connectToDatabase } from "@/lib/db";

import { UploadedContent } from "@/models/UploadedContent";
import { ChunkEmbedding } from "@/models/ChunkEmbedding";

import { uploadBuffer } from "@/lib/cloudinary";

import {
  extractTextFromBuffer,
  chunkText,
} from "@/utils/pdfExtractor";

import { generateEmbedding } from "@/services/aiService";

import { checkRateLimit } from "@/utils/rateLimiter";

import { sanitizeInput } from "@/utils/XssShield";

import { getAuthUser } from "@/utils/getAuthUser";

export async function POST(req: Request) {
  try {
    // =========================
    // RATE LIMIT
    // =========================

    const clientIp =
      req.headers.get("x-forwarded-for") ||
      "127.0.0.1";

    if (checkRateLimit(clientIp, 10, 60000)) {
      return NextResponse.json(
        {
          error:
            "Too many uploads. Try again later.",
        },
        { status: 429 }
      );
    }

    // =========================
    // AUTH
    // =========================

    const authUser = await getAuthUser();

    if (!authUser) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        { status: 401 }
      );
    }

    // =========================
    // FORM DATA
    // =========================

    const formData = await req.formData();

    const file = formData.get("file") as File;

    const title =
      (formData.get("title") as string) ||
      "Untitled";

    const courseId =
      formData.get("courseId") as string;

    const lessonId =
      (formData.get("lessonId") as string) ||
      null;

    if (!courseId) {
      return NextResponse.json(
        {
          error: "courseId required",
        },
        { status: 400 }
      );
    }

    if (!file) {
      return NextResponse.json(
        {
          error: "No file uploaded",
        },
        { status: 400 }
      );
    }

    // =========================
    // FILE VALIDATION
    // =========================

    const fileName = file.name;
    const fileType = file.type;

    const allowedTypes = [
      "application/pdf",
      "text/plain",
    ];

    const isAllowed =
      allowedTypes.includes(fileType) ||
      fileName.endsWith(".pdf") ||
      fileName.endsWith(".txt");

    if (!isAllowed) {
      return NextResponse.json(
        {
          error:
            "Only PDF/TXT supported",
        },
        { status: 400 }
      );
    }

    // =========================
    // FILE SIZE
    // =========================

    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json(
        {
          error:
            "File exceeds 15MB limit",
        },
        { status: 400 }
      );
    }

    // =========================
    // BUFFER
    // =========================

    const arrayBuffer =
      await file.arrayBuffer();

    const buffer = Buffer.from(arrayBuffer);

    // =========================
    // CLOUDINARY
    // =========================

    const uploadResult =
      await uploadBuffer(
        buffer,
        fileName,
        "course_materials"
      );

    // =========================
    // DB
    // =========================

    await connectToDatabase();

    // =========================
    // STORE DOCUMENT
    // =========================

    const docEntry =
      await UploadedContent.create({
        title: sanitizeInput(title),

        fileName,

        fileUrl:
          uploadResult.secure_url,

        fileType,

        processed: false,

        courseId,

        lessonId,
      });

    // =========================
    // EXTRACT TEXT
    // =========================

    const { text, pagesCount } =
      await extractTextFromBuffer(
        buffer,
        fileType
      );

    console.log(
      "📄 Extracted length:",
      text.length
    );

    if (!text || text.trim().length < 20) {
      return NextResponse.json(
        {
          error:
            "No readable text found",
        },
        { status: 400 }
      );
    }

    // =========================
    // CHUNK
    // =========================

    const textChunks =
      chunkText(text);

    console.log(
      `✂ ${textChunks.length} chunks`
    );

    // =========================
    // EMBEDDINGS
    // =========================

    const batchSize = 5;

    for (
      let i = 0;
      i < textChunks.length;
      i += batchSize
    ) {
      const batch =
        textChunks.slice(
          i,
          i + batchSize
        );

      await Promise.all(
        batch.map(
          async (
            chunkContent,
            index
          ) => {
            const chunkIndex =
              i + index;

            try {
              console.log(
                `🧠 Embedding chunk ${chunkIndex}`
              );

              const embeddingVector =
                await generateEmbedding(
                  chunkContent
                );

              await ChunkEmbedding.create({
                documentId:
                  docEntry._id,

                 courseId: docEntry.courseId,

                  lessonId: docEntry.lessonId,

                text: chunkContent,

                embedding:
                  embeddingVector,

                metadata: {
                  chunkIndex,

                  docTitle: title,

                  pageNumber:
                    Math.min(
                      pagesCount,
                      Math.ceil(
                        ((chunkIndex +
                          1) /
                          textChunks.length) *
                          pagesCount
                      )
                    ),
                },
              });
            } catch (err) {
              console.error(
                `❌ Chunk ${chunkIndex} failed`,
                err
              );
            }
          }
        )
      );
    }

    // =========================
    // VERIFY
    // =========================

    const insertedChunks =
      await ChunkEmbedding.countDocuments(
        {
          documentId:
            docEntry._id,
        }
      );

    console.log(
      `✅ Stored ${insertedChunks} chunks`
    );

    // =========================
    // FINALIZE
    // =========================

    docEntry.processed = true;

    await docEntry.save();

    console.log(
      `✅ Indexed ${title}`
    );

    return NextResponse.json(
      {
        message:
          "Document indexed successfully",

        document: {
          id: docEntry._id,

          title,

          chunksIndexed:
            insertedChunks,
        },
      },
      {
        status: 201,
      }
    );
  } catch (error: any) {
    console.error(
      "Upload pipeline failed:",
      error
    );

    return NextResponse.json(
      {
        error:
          error.message ||
          "Upload failed",
      },
      {
        status: 500,
      }
    );
  }
}