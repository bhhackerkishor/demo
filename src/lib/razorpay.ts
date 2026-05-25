import Razorpay from "razorpay";

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

const isRazorpayConfigured = !!(keyId && keySecret);

if (!isRazorpayConfigured) {
  console.warn("⚠️ Warning: RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not defined. Payments will run in mock demo mode.");
}

export const razorpay = isRazorpayConfigured 
  ? new Razorpay({
      key_id: keyId!,
      key_secret: keySecret!,
    })
  : null;

export const isPaymentMockMode = !isRazorpayConfigured;
export const RAZORPAY_KEY_ID = keyId || "rzp_test_mockKey12345";
