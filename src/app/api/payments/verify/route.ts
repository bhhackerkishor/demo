import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectToDatabase } from "@/lib/db";
import { Payment } from "@/models/Payment";
import  User  from "@/models/User";
import { Subscription } from "@/models/Subscription";
import { isPaymentMockMode } from "@/lib/razorpay";
import { getAuthUser } from "@/utils/getAuthUser";



export async function POST(req: Request) {
  try {
    const authUser = await getAuthUser();
    
   if (!authUser) {
      return NextResponse.json(
        { error: "Access denied. Unauthorized." },
        { status: 401 }
      );
    }
    const userId=authUser.userId;

    const { orderId, paymentId, signature } = await req.json();

    if (!orderId || !paymentId) {
      return NextResponse.json({ error: "Missing required checkout parameters." }, { status: 400 });
    }

    await connectToDatabase();

    // Find the pending payment transaction log
    const payment = await Payment.findOne({ userId, orderId });
    if (!payment) {
      return NextResponse.json({ error: "Payment transaction session not found." }, { status: 404 });
    }

    let isSignatureValid = false;

    if (isPaymentMockMode) {
      // Mock payment verification simulation succeeds automatically
      console.log(`💳 [Payment Verification] Mock mode auto-verifying order: ${orderId}`);
      isSignatureValid = true;
    } else {
      // Production HMAC-SHA256 signature verification
      const secret = process.env.RAZORPAY_KEY_SECRET;
      if (!secret) {
        throw new Error("Razorpay secret keys are not configured.");
      }

      const generatedSignature = crypto
        .createHmac("sha256", secret)
        .update(`${orderId}|${paymentId}`)
        .digest("hex");

      isSignatureValid = generatedSignature === signature;
    }

    if (!isSignatureValid) {
      payment.status = "failed";
      await payment.save();
      return NextResponse.json({ error: "Payment verification failed. Invalid signature." }, { status: 400 });
    }

    // 1. Mark payment as completed
    payment.paymentId = paymentId;
    payment.signature = signature || "simulated_sig_12345";
    payment.status = "completed";
    await payment.save();

    // 2. Upgrade student to premium tier
    await User.findByIdAndUpdate(userId, { subscriptionStatus: "premium" });

    // 3. Create/Update Active subscription
    const currentPeriodEnd = new Date();
    currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1); // 1-month billing cycle

    await Subscription.findOneAndUpdate(
      { userId },
      {
        userId,
        razorpaySubscriptionId: paymentId.startsWith("pay_") ? `sub_${paymentId.substring(4)}` : `sub_mock_${Date.now()}`,
        planId: "premium_monthly_499",
        status: "active",
        currentPeriodEnd,
      },
      { upsert: true, new: true }
    );

    console.log(`✅ [Payment Verification] Order ${orderId} fully verified. Upgraded user ${userId} to Premium.`);

    return NextResponse.json({
      message: "Payment successfully verified. Welcome to Premium access!",
      subscriptionStatus: "premium",
    });

  } catch (error: any) {
    console.error("Payment Verification Failed:", error);
    return NextResponse.json(
      { error: error.message || "An unexpected error occurred during payment verification." },
      { status: 500 }
    );
  }
}
