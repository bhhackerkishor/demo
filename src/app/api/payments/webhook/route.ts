import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectToDatabase } from "@/lib/db";
import { Payment } from "@/models/Payment";
import  User  from "@/models/User";
import { Subscription } from "@/models/Subscription";

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature");
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "edu_webhook_secret_key_glow";

    if (!signature) {
      console.warn("⚠️ Webhook signature missing in headers.");
      return NextResponse.json({ error: "Missing webhook signature." }, { status: 400 });
    }

    // Verify HMAC SHA256 webhook signature
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    if (expectedSignature !== signature) {
      console.warn("❌ Webhook signature verification mismatch.");
      return NextResponse.json({ error: "Invalid webhook signature verification." }, { status: 400 });
    }

    const payload = JSON.parse(rawBody);
    console.log(`🔔 [Payments Webhook] Received webhook event: ${payload.event}`);

    // Parse pay.captured event
    if (payload.event === "payment.captured") {
      const paymentEntity = payload.payload.payment.entity;
      const orderId = paymentEntity.order_id;
      const paymentId = paymentEntity.id;

      await connectToDatabase();

      // Find original pending transaction log
      const paymentLog = await Payment.findOne({ orderId });
      if (paymentLog && paymentLog.status !== "completed") {
        paymentLog.paymentId = paymentId;
        paymentLog.status = "completed";
        await paymentLog.save();

        const userId = paymentLog.userId;
        
        // Upgrade User & Subscription
        await User.findByIdAndUpdate(userId, { subscriptionStatus: "premium" });
        
        const currentPeriodEnd = new Date();
        currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);

        await Subscription.findOneAndUpdate(
          { userId },
          {
            userId,
            razorpaySubscriptionId: `sub_webhook_${paymentId}`,
            planId: "premium_monthly_499",
            status: "active",
            currentPeriodEnd,
          },
          { upsert: true }
        );

        console.log(`✅ [Payments Webhook] Asynchronously captured order: ${orderId}. User ${userId} upgraded to Premium.`);
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook processing failure:", error);
    return NextResponse.json({ error: "Webhook capture failure." }, { status: 500 });
  }
}
