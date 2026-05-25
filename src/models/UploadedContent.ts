import mongoose, {
  Schema,
  Document,
  model,Model,models,
} from "mongoose";

export interface IUploadedContent
  extends Document {
  title: string;

  fileName: string;

  fileUrl: string;

  fileType: string;

  processed: boolean;

  courseId?: mongoose.Types.ObjectId;

  lessonId?: mongoose.Types.ObjectId;

  createdAt: Date;

  updatedAt: Date;
}

const UploadedContentSchema =
  new Schema<IUploadedContent>(
    {
      title: {
        type: String,
        required: true,
        trim: true,
      },

      fileName: {
        type: String,
        required: true,
      },

      fileUrl: {
        type: String,
        required: true,
      },

      fileType: {
        type: String,
        required: true,
        default: "application/pdf",
      },

      processed: {
        type: Boolean,
        default: false,
      },

      courseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: false,
      },

      lessonId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lesson",
        required: false,
      },
    },
    {
      timestamps: true,
    }
  );

export const UploadedContent :Model<IUploadedContent>=
  models.UploadedContent ||
  model<IUploadedContent>(
    "UploadedContent",
    UploadedContentSchema
  );