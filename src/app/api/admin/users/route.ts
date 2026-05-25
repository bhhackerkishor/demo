import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import  User  from "@/models/User";

// GET /api/admin/users - List all users (Admin only)
export async function GET(req: Request) {
  try {
    const role = req.headers.get("x-user-role");
    if (role !== "admin") {
      return NextResponse.json({ error: "Access forbidden. Admin role required." }, { status: 403 });
    }

    await connectToDatabase();

    const users = await User.find({})
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error("Failed to list users:", error);
    return NextResponse.json({ error: "Failed to list users." }, { status: 500 });
  }
}

// PUT /api/admin/users - Edit user details like role/subscription (Admin only)
export async function PUT(req: Request) {
  try {
    const role = req.headers.get("x-user-role");
    if (role !== "admin") {
      return NextResponse.json({ error: "Access forbidden. Admin role required." }, { status: 403 });
    }

    const { userId, updates } = await req.json();

    if (!userId || !updates) {
      return NextResponse.json({ error: "Missing userId or updates payload." }, { status: 400 });
    }

    await connectToDatabase();

    // Prevent administrators from locking themselves out by accident
    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return NextResponse.json({ error: "Student account not found." }, { status: 404 });
    }

    // Apply allowed updates only
    if (updates.role) targetUser.role = updates.role;
    if (updates.subscriptionStatus) targetUser.subscriptionStatus = updates.subscriptionStatus;
    
    await targetUser.save();

    console.log(`👤 [Admin API] Modified user ${targetUser.email}: role=${targetUser.role}, status=${targetUser.subscriptionStatus}`);

    return NextResponse.json({ 
      message: "User account updated successfully.", 
      user: {
        id: targetUser._id,
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
        subscriptionStatus: targetUser.subscriptionStatus
      }
    });

  } catch (error: any) {
    console.error("Failed to update user:", error);
    return NextResponse.json({ error: error.message || "Failed to update user account details." }, { status: 500 });
  }
}
