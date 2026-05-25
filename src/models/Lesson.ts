import mongoose, { Schema, model, models, Model } from "mongoose";

export interface ILesson extends Document {
  courseId: mongoose.Types.ObjectId;
  title: string;
  content: string; // Markdown text or course text content
  videoUrl: string;
  isFreePreview: boolean;
  duration: number; // in minutes
  createdAt: Date;
  updatedAt: Date;
}

const LessonSchema = new Schema<ILesson>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: "" },
    videoUrl: { type: String, default: "" },
    isFreePreview: { type: Boolean, default: false },
    duration: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Lesson :Model<ILesson>=
       models.Lesson || mongoose.model<ILesson>("Lesson", LessonSchema);
