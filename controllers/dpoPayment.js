import {
  createPaymentToken,
  getPaymentRedirectUrl,
} from "../utils/dpoService.js";
import { DPO_CONFIG } from "../config/dpoConfig.js";
import {verifyPaymentToken} from "../utils/dpoService.js"
import Order from "../models/orderModel.js";

export const initiateDpoPayment = async (req, res) => {
  try {
    const {
      orderId,
      totalAmount,
      currency = "RWF",
      email,
      phone,
      firstName,
      lastName,
      serviceDescription = "Payment for service",
      callbackUrl = "https://lindocae-frontend.vercel.app/payment/success",
    } = req.body;

    if (!orderId || !totalAmount || !email || !phone || !firstName) {
      return res.status(400).json({
        message:
          "Missing required fields: orderId, totalAmount, email, phone, or firstName",
      });
    }

    // Optional: you can verify order exists and status before initiating payment
    // const order = await Order.findById(orderId);
    // if (!order) return res.status(404).json({ message: "Order not found." });

    // Build DPO payload
    const paymentData = {
      orderId: orderId.toString(),
      totalAmount,
      currency,
      customerName: firstName,
      customerLastName: lastName || "",
      customerEmail: email,
      customerPhone: phone,
      redirectUrl: callbackUrl,
      backUrl: "https://lindocae-frontend.vercel.app/payment/cancel",
      serviceType: DPO_CONFIG.serviceType,
      serviceDescription,
    };

    const dpoResponse = await createPaymentToken(paymentData);

    const token = dpoResponse?.TransToken;
    if (!token) {
      return res
        .status(500)
        .json({ message: "Failed to generate DPO payment token" });
    }

    const redirectUrl = getPaymentRedirectUrl(token);

    // Optionally save token & redirect URL to order
    await Order.findByIdAndUpdate(orderId, {
      dpoTransactionToken: token,
      dpoRedirectUrl: redirectUrl,
    });

    res.status(200).json({
      message: "Payment token created successfully",
      token,
      redirectUrl,
    });
  } catch (error) {
    console.error("DPO payment initiation failed:", error.message);
    res.status(500).json({
      message: "Failed to initiate payment",
      error: error.message,
    });
  }
};


export const verifyDpoPayment = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ success: false, message: "Missing token in request body" });
    }

    const verificationResult = await verifyPaymentToken(token);

    // Log raw result for debugging
    console.log("🔍 DPO Verification Result:", verificationResult);

    if (verificationResult?.Result === "000") {
      // ✅ Payment verified successfully
      // TODO: Update order status in DB

      return res.status(200).json({
        success: true,
        message: "Payment verified successfully",
        details: verificationResult,
      });
    } else {
      // ❌ DPO returned a failure
      return res.status(400).json({
        success: false,
        message: verificationResult?.ResultExplanation || "Payment verification failed",
        details: verificationResult,
      });
    }
  } catch (error) {
    console.error("❌ DPO verification error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Verification failed due to server error",
      error: error.message,
    });
  }
};