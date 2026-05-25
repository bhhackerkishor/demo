import mongoose, { Schema, Model, models, model } from "mongoose";

export interface IUser {
  name: string;
  email: string;
  passwordHash: string;
  role: "student" | "admin";
  subscriptionStatus: "free" | "premium";
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },

    passwordHash: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },

    subscriptionStatus: {
      type: String,
      enum: ["free", "premium"],
      default: "free",
    },

    resetPasswordToken: {
      type: String,
    },

    resetPasswordExpires: {
      type: Date,
    },

    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const User: Model<IUser> =
  models.User || model<IUser>("User", UserSchema);

export default User;