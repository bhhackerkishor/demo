import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import  Course  from "@/models/Course";
import { Lesson } from "@/models/Lesson";
import { getAuthUser } from "@/utils/getAuthUser";
// GET /api/courses/[slug] - Fetch a single course by slug with lessons populated
export async function GET(req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  try {
    const { slug } = params;
    await connectToDatabase();

    const course = await Course.findOne({ slug }).populate("lessons");
    if (!course) {
      return NextResponse.json({ error: "Course capsule not found." }, { status: 404 });
    }

    return NextResponse.json({ course });
  } catch (error: any) {
    console.error("Failed to load course details:", error);
    return NextResponse.json({ error: "Failed to load course details." }, { status: 500 });
  }
}

// PUT /api/courses/[slug] - Update a course (Admin only)
export async function PUT(req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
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

    const { slug } = params;
    const updates = await req.json();

    await connectToDatabase();

    const course = await Course.findOneAndUpdate(
      { slug },
      { $set: updates },
      { new: true }
    );

    if (!course) {
      return NextResponse.json({ error: "Course capsule not found." }, { status: 404 });
    }

    return NextResponse.json({ message: "Course updated successfully.", course });
  } catch (error: any) {
    console.error("Failed to update course:", error);
    return NextResponse.json({ error: error.message || "Failed to update course." }, { status: 500 });
  }
}

// DELETE /api/courses/[slug] - Purge course and its lessons (Admin only)
export async function DELETE(req: Request, props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  try {
    const role = req.headers.get("x-user-role");
    if (role !== "admin") {
      return NextResponse.json({ error: "Access forbidden. Admin role required." }, { status: 403 });
    }

    const { slug } = params;

    await connectToDatabase();

    const course = await Course.findOne({ slug });
    if (!course) {
      return NextResponse.json({ error: "Course capsule not found." }, { status: 404 });
    }

    // Purge all associated lessons
    await Lesson.deleteMany({ courseId: course._id });
    
    // Purge course itself
    await Course.deleteOne({ _id: course._id });

    console.log(`🗑️ [Admin API] Purged course: ${course.title}`);

    return NextResponse.json({ message: "Course and all associated lessons purged successfully." });
  } catch (error: any) {
    console.error("Failed to purge course:", error);
    return NextResponse.json({ error: "Failed to purge course." }, { status: 500 });
  }
}
