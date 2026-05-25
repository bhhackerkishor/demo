import mongoose, { Schema, Document,Model ,model,models } from "mongoose";

const MetadataSchema = new Schema(
  {
    chunkIndex: { type: Number, required: true },
    pageNumber: { type: Number },
    docTitle: { type: String },
    lessonTitle: { type: String },
    contentType: { type: String },
  },
  { _id: false } // Important: no _id for subdocs
);

export interface IMetadata {
  chunkIndex: number;
  pageNumber?: number;
  docTitle?: string;
  lessonTitle?: string;
  contentType?: string;
}

export interface IChunkEmbedding extends Document {
  documentId?: mongoose.Types.ObjectId;
  courseId?: mongoose.Types.ObjectId;
  lessonId?: mongoose.Types.ObjectId;
  text: string;
  embedding: number[];
  metadata: IMetadata;
  createdAt: Date;
  updatedAt: Date;
}

const ChunkEmbeddingSchema = new Schema<IChunkEmbedding>(
  {
    documentId: {
      type: Schema.Types.ObjectId,
      ref: "UploadedContent",
      index: true,
    },
    courseId: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      index: true,
    },
    lessonId: {
      type: Schema.Types.ObjectId,
      ref: "Lesson",
      index: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    embedding: {
      type: [Number],
      required: true,
    },
    metadata: MetadataSchema,   // ← Use the schema here
  },
  { timestamps: true }
);

const ChunkEmbeddingModel :Model<IChunkEmbedding>=
  models.ChunkEmbedding ||
  model<IChunkEmbedding>("ChunkEmbedding", ChunkEmbeddingSchema);

export const ChunkEmbedding = ChunkEmbeddingModel;