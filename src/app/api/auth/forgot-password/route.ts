import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectToDatabase } from "@/lib/db";
import  User  from "@/models/User";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    await connectToDatabase();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: "No account matched this email address." }, { status: 404 });
    }

    // Generate secure random recovery token
    const resetToken = crypto.randomBytes(20).toString("hex");

    // Save recovery details to user
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = new Date(Date.now() + 3600000); // Valid for 1 hour
    await user.save();

    // In-development recovery logger
    const recoveryLink = `${req.headers.get("origin") || "http://localhost:3000"}/reset-password?token=${resetToken}`;
    console.log(`🔑 [Recovery API] Password reset triggered for ${email}.`);
    console.log(`🔗 Recovery Link: ${recoveryLink}`);

    return NextResponse.json({
      message: "Password recovery link successfully prepared. Check terminal server logs to copy your link!",
      recoveryLink, // Returned directly in response to simplify local developer validations!
      token: resetToken,
    });

  } catch (error: any) {
    console.error("Forgot Password Error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred during password recovery initialization." },
      { status: 500 }
    );
  }
}
