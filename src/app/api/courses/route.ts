import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import  Course  from "@/models/Course";
import { getAuthUser } from "@/utils/getAuthUser";
// GET /api/courses - List all courses
export async function GET() {
  try {
    await connectToDatabase();
    const courses = await Course.find({}).populate("lessons", "title duration isFreePreview").sort({ createdAt: -1 });
    return NextResponse.json({ courses });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to retrieve courses." }, { status: 500 });
  }
}

// POST /api/courses - Create a new course (Admin only)
export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser();
    
        if (!authUser) {
          return NextResponse.json(
            { error: "Access denied. Unauthorized." },
            { status: 401 }
          );
        }
    
    if (authUser.role !== "admin") {
      return NextResponse.json({ error: "Access forbidden. Admin role required." }, { status: 403 });
    }

    const { title, description, thumbnailUrl, difficulty, isPremium } = await req.json();

    if (!title || !description) {
      return NextResponse.json({ error: "Please provide a title and description." }, { status: 400 });
    }

    const slug = title.toLowerCase().replace(/[^a-zA-Z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

    await connectToDatabase();

    // Check slug collision
    const existing = await Course.findOne({ slug });
    const finalSlug = existing 
      ? `${slug}-${Date.now().toString().substring(8)}`
      : slug;
    
    const newCourse = await Course.create({
      title,
      slug: finalSlug,
      description,
      thumbnailUrl:
        thumbnailUrl ||
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800",
      difficulty: difficulty || "beginner",
      isPremium: isPremium || false,
      lessons: [],
      enrolledStudents: [],
    });

   

    return NextResponse.json({ message: "Course created successfully.", course: newCourse }, { status: 201 });
  } catch (error: any) {
    console.error("Course creation failed:", error);
    return NextResponse.json({ error: error.message || "Failed to create course." }, { status: 500 });
  }
}
