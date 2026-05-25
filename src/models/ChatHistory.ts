import mongoose, { Schema,Model,models,model, Document } from "mongoose";

export interface IChatMessage {
  sender: "user" | "ai";
  text: string;
  sources?: {
    docTitle: string;
    pageNumber?: number;
    chunkSnippet: string;
  }[];
  timestamp: Date;
}

export interface IChatHistory extends Document {
  userId: mongoose.Types.ObjectId;
  conversationId: string;
  messages: IChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

const ChatMessageSchema = new Schema<IChatMessage>({
  sender: { type: String, enum: ["user", "ai"], required: true },
  text: { type: String, required: true },
  sources: [{
    docTitle: { type: String },
    pageNumber: { type: Number },
    chunkSnippet: { type: String }
  }],
  timestamp: { type: Date, default: Date.now }
});

const ChatHistorySchema = new Schema<IChatHistory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    conversationId: { type: String, required: true, unique: true, index: true },
    messages: [ChatMessageSchema],
  },
  { timestamps: true }
);

export const ChatHistory:Model<IChatHistory> =
   models.ChatHistory || model<IChatHistory>("ChatHistory", ChatHistorySchema);
