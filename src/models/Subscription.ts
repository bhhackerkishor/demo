import mongoose,{ Schema, model, models, Model ,Document} from "mongoose";

export interface ISubscription extends Document {
  userId: mongoose.Types.ObjectId;
  razorpaySubscriptionId?: string;
  planId: string;
  status: "active" | "expired" | "cancelled" | "pending";
  currentPeriodEnd: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    razorpaySubscriptionId: { type: String, unique: true, sparse: true },
    planId: { type: String, required: true }, // e.g. "plan_monthly_premium" or "premium_one_time"
    status: { 
      type: String, 
      enum: ["active", "expired", "cancelled", "pending"], 
      default: "pending" 
    },
    currentPeriodEnd: { type: Date, required: true },
  },
  { timestamps: true }
);


export const Subscription :Model<ISubscription>=
       models.Subscription || model<ISubscription>("Subscription", SubscriptionSchema);