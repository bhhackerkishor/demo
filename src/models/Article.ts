import mongoose, { Schema,Model,model,models, Document } from "mongoose";

export interface IArticle extends Document {
  title: string;
  slug: string;
  summary: string;
  content: string;
  coverImageUrl: string;
  author: mongoose.Types.ObjectId;
  tags: string[];
  isPremium: boolean;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ArticleSchema = new Schema<IArticle>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    summary: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    coverImageUrl: { type: String, default: "" },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tags: [{ type: String, trim: true }],
    isPremium: { type: Boolean, default: false },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Article:Model<IArticle>
 = models.Article || model<IArticle>("Article", ArticleSchema);
