import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import  User  from "@/models/User";
import { hashPassword } from "@/utils/auth";

export async function POST(req: Request) {
  try {
    const { token, newPassword } = await req.json();

    if (!token || !newPassword) {
      return NextResponse.json({ error: "Missing required token or password values." }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters long." }, { status: 400 });
    }

    await connectToDatabase();

    // Find valid token within expiry limits
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      return NextResponse.json({ error: "Invalid or expired password reset token." }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await hashPassword(newPassword);

    // Save and clear tokens
    user.passwordHash = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    console.log(`✅ [Recovery API] Password successfully reset for user: ${user.email}`);

    return NextResponse.json({
      message: "Password updated successfully. You can now log in with your new credentials.",
    });

  } catch (error: any) {
    console.error("Reset Password Error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred updating your password." },
      { status: 500 }
    );
  }
}
