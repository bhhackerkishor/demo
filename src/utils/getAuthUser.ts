import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/db";
import  User  from "@/models/User";
import { verifyToken } from "@/utils/auth";

export async function getAuthUser() {
  try {
    const cookieStore = await cookies();

    const tokenCookie = cookieStore.get("token");
    //console.log(tokenCookie);

    if (!tokenCookie?.value) {
      return null;
    }

    const decoded = verifyToken(tokenCookie.value);
     //console.log(decoded);
    if (!decoded) {
      return null;
    }

    await connectToDatabase();

    const user = await User.findById(decoded.userId);

    if (!user) {
      return null;
    }

    return {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      subscriptionStatus: user.subscriptionStatus,
    };
  } catch (error) {
    console.error("getAuthUser error:", error);
    return null;
  }
}