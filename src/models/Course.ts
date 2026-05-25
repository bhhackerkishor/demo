import mongoose,{ Schema, model, models, Model ,Document} from "mongoose";

export interface ICourse extends Document {
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  isPremium: boolean;
  lessons: mongoose.Types.ObjectId[];
  enrolledStudents: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    thumbnailUrl: { type: String, default: "" },
    difficulty: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
    isPremium: { type: Boolean, default: false },
    lessons: [{ type: Schema.Types.ObjectId, ref: "Lesson" }],
    enrolledStudents: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

 const Course : Model<ICourse>= models.Course || model<ICourse>("Course", CourseSchema);
export default Course;