import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Payment } from "@/models/Payment";
import {
  razorpay,
  isPaymentMockMode,
  RAZORPAY_KEY_ID,
} from "@/lib/razorpay";

import { getAuthUser } from "@/utils/getAuthUser";

export async function POST(req: Request) {
  try {
    // ✅ Decode JWT from cookies
    const authUser = await getAuthUser();
    console.log(authUser)

    if (!authUser) {
      return NextResponse.json(
        { error: "Access denied. Unauthorized." },
        { status: 401 }
      );
    }

    const userId = authUser.userId;

    await connectToDatabase();

    const AMOUNT_INR = 499;
    const AMOUNT_PAISE = AMOUNT_INR * 100;

    // ✅ Mock payment mode
    if (isPaymentMockMode) {
      const mockOrderId = `order_mock_${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 7)}`;

      await Payment.create({
        userId,
        orderId: mockOrderId,
        amount: AMOUNT_INR,
        status: "pending",
      });

      console.log(
        `💳 [Payment API] Created simulated mock order: ${mockOrderId}`
      );

      return NextResponse.json({
        mockMode: true,
        orderId: mockOrderId,
        amount: AMOUNT_PAISE,
        currency: "INR",
        keyId: RAZORPAY_KEY_ID,
      });
    }

    // ✅ Production Razorpay
    if (!razorpay) {
      throw new Error("Razorpay client failed to initialize.");
    }

    const options = {
      amount: AMOUNT_PAISE,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    await Payment.create({
      userId,
      orderId: order.id,
      amount: AMOUNT_INR,
      status: "pending",
    });

    console.log(
      `💳 [Payment API] Created Razorpay order: ${order.id}`
    );

    return NextResponse.json({
      mockMode: false,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: RAZORPAY_KEY_ID,
    });

  } catch (error: any) {
    console.error("Payment Order Creation Failed:", error);

    return NextResponse.json(
      {
        error:
          error.message ||
          "An unexpected error occurred during checkout initialization.",
      },
      { status: 500 }
    );
  }
}