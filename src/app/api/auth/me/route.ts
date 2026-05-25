import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import  User  from "@/models/User";
import { verifyToken } from "@/utils/auth";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const tokenCookie = cookieStore.get("token");

    if (!tokenCookie || !tokenCookie.value) {
      return NextResponse.json(
        { error: "Not authenticated. No session token." },
        { status: 401 }
      );
    }

    const decoded = verifyToken(tokenCookie.value);
    if (!decoded) {
      return NextResponse.json(
        { error: "Invalid or expired session token." },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const user = await User.findById(decoded.userId).select("-passwordHash");
    if (!user) {
      return NextResponse.json(
        { error: "User session expired or user not found." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        subscriptionStatus: user.subscriptionStatus,
      },
    });
  } catch (error: any) {
    console.error("Session verification error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred verifying the session." },
      { status: 500 }
    );
  }
}
