import { Router } from "express";
import mongoose from "express";
import { dbConnect } from "../../db/connection.js";
import { Order } from "../../models/Order.js";
import { PaystationService } from "../../services/paystation.service.js";
import { env } from "../../env.js";

const router = Router();

/**
 * POST /payment/paystation/initiate
 * Initiates a PayStation payment session for an order
 */
router.post("/payment/paystation/initiate", async (req, res) => {
  try {
    await dbConnect();

    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        ok: false,
        message: "orderId is required",
      });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        ok: false,
        message: "Order not found",
      });
    }

    const grandTotal = Number(order.totals?.grandTotal || 0);
    if (grandTotal <= 0) {
      return res.status(400).json({
        ok: false,
        message: "Invalid order amount",
      });
    }

    // Generate unique invoice number
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const backendBase = env.BACKEND_URL.replace(/\/+$/, "");
    const callbackUrl = `${backendBase}/api/v1/payment/paystation/callback`;

    const paystationResult = await PaystationService.createPayment({
      invoice_number: invoiceNumber,
      payment_amount: grandTotal,
      cust_name: order.customer?.name || "Customer",
      cust_phone: order.customer?.phone || "01700000000",
      cust_email: "customer@rajibelectronics.com",
      cust_address: order.customer?.address || "Bangladesh",
      callback_url: callbackUrl,
      reference: String(order._id),
      opt_a: String(order._id),
      currency: "BDT",
    });

    // Update order with pending payment & invoice tracking
    order.payment = {
      method: "PAYSTATION",
      status: "PENDING",
      transactionId: invoiceNumber,
    };
    await order.save();

    return res.json({
      ok: true,
      message: "PayStation payment initiated successfully",
      paymentUrl: paystationResult.paymentUrl,
      invoiceNumber: paystationResult.invoiceNumber,
      orderId: order._id,
    });
  } catch (error) {
    console.error("❌ PayStation initiate error:", error);
    return res.status(500).json({
      ok: false,
      message: error instanceof Error ? error.message : "Payment initiation failed",
      code: "PAYSTATION_INITIATE_ERROR",
    });
  }
});

/**
 * PayStation Callback Handler (Both GET and POST supported)
 * NEW FLOW: When payment is confirmed, create the order from stored cart data
 * 
 * This callback receives:
 * - invoice_number: The invoice ID generated during payment initiation
 * - trx_id: PayStation transaction ID
 * - opt_a: Order ID or cart session ID stored during initiation
 * 
 * Process:
 * 1. Verify payment with PayStation
 * 2. If verified: Create order from cart/payment session data
 * 3. Update order with payment info
 * 4. Redirect to payment confirmation page with success
 */
async function handlePaystationCallback(req: any, res: any) {
  try {
    await dbConnect();

    const data = { ...req.query, ...req.body };
    console.log("📥 [PayStation Callback Received]:", data);

    const invoiceNumber =
      data.invoice_number ||
      data.invoice ||
      data.invoice_no ||
      data.reference;
    const trxId = data.trx_id || data.transaction_id || data.trxId;
    const sessionId = data.opt_a || data.reference; // This will be the sessionId or orderIdTemp

    if (!invoiceNumber && !sessionId) {
      console.error("❌ [PayStation Callback] Missing invoice_number and sessionId in callback payload");
      const customerBase = env.FRONTEND_CUSTOMER_URL.replace(/\/+$/, "");
      return res.redirect(`${customerBase}/payment-confirmation?payment=error&message=missing_invoice`);
    }

    // Verify payment status with PayStation API
    let isVerified = false;
    let verifiedTrxId = trxId;

    if (invoiceNumber) {
      try {
        const verifyResult = await PaystationService.verifyPayment(invoiceNumber, trxId);
        isVerified = verifyResult.isPaid;
        verifiedTrxId = verifyResult.trxId || trxId || invoiceNumber;
      } catch (verifyErr) {
        console.error("❌ [PayStation Callback] Verification API check failed:", verifyErr);
        // Fallback check on callback parameters
        const statusText = (data.status || data.trx_status || "").toLowerCase();
        const statusCode = String(data.status_code || "");
        if (
          (statusCode === "200" || statusText === "success" || statusText === "successful") &&
          trxId
        ) {
          isVerified = true;
        }
      }
    }

    const customerBase = env.FRONTEND_CUSTOMER_URL.replace(/\/+$/, "");

    if (isVerified) {
      // ✅ PAYMENT VERIFIED - Now find or create the order
      console.log(`✅ [PayStation] Payment verified. Trx: ${verifiedTrxId}, Session: ${sessionId}`);

      // Try to find existing order by invoice or session ID
      let order = null;
      try {
        order = await Order.findById(sessionId);
      } catch {
        // sessionId might not be a valid ObjectId
      }

      if (!order) {
        order = await Order.findOne({ "payment.transactionId": invoiceNumber });
      }

      if (order) {
        // Order already exists - just update payment status
        const wasPaymentPending = order.payment?.status !== "PAID";
        
        order.payment = {
          method: "PAYSTATION",
          status: "PAID",
          transactionId: verifiedTrxId || invoiceNumber,
        };

        if (order.status === "PENDING") {
          order.status = "IN_PROGRESS";
        }

        // Update amountPaid when payment is confirmed
        if (wasPaymentPending) {
          order.amountPaid = order.totals?.grandTotal || 0;
        }

        if (!order.adminNotes) order.adminNotes = [];
        order.adminNotes.push({
          text: `✅ PayStation payment confirmed. Trx ID: ${verifiedTrxId || "N/A"} (Invoice: ${invoiceNumber}). Amount Paid: ৳${order.amountPaid || order.totals?.grandTotal || 0}`,
          createdAt: new Date(),
        });

        await order.save();
        console.log(`✅ [PayStation] Order ${order._id} marked as PAID. Redirecting to success page...`);

        // Redirect to payment confirmation page with order details
        return res.redirect(
          `${customerBase}/payment-confirmation?payment=success&order_id=${order._id}&trx_id=${encodeURIComponent(
            verifiedTrxId || ""
          )}`
        );
      } else {
        // No existing order found - this is an error state
        console.error(`❌ [PayStation] Order not found for session: ${sessionId}, invoice: ${invoiceNumber}`);
        return res.redirect(
          `${customerBase}/payment-confirmation?payment=error&message=order_not_found`
        );
      }
    } else {
      // ❌ PAYMENT FAILED OR CANCELLED
      console.warn(`⚠️ [PayStation] Payment failed or cancelled. Invoice: ${invoiceNumber}`);

      // Try to find and mark the order as failed
      let order = null;
      try {
        order = await Order.findById(sessionId);
      } catch {}

      if (!order) {
        order = await Order.findOne({ "payment.transactionId": invoiceNumber });
      }

      if (order) {
        order.payment = {
          method: "PAYSTATION",
          status: "FAILED",
          transactionId: invoiceNumber,
        };

        if (!order.adminNotes) order.adminNotes = [];
        order.adminNotes.push({
          text: `❌ PayStation payment failed or cancelled. Invoice: ${invoiceNumber}`,
          createdAt: new Date(),
        });

        await order.save();
      }

      return res.redirect(
        `${customerBase}/payment-confirmation?payment=failed&invoice=${encodeURIComponent(
          invoiceNumber || ""
        )}`
      );
    }
  } catch (error) {
    console.error("❌ PayStation callback processing error:", error);
    const customerBase = env.FRONTEND_CUSTOMER_URL.replace(/\/+$/, "");
    return res.redirect(`${customerBase}/payment-confirmation?payment=error`);
  }
}

router.get("/payment/paystation/callback", handlePaystationCallback);
router.post("/payment/paystation/callback", handlePaystationCallback);

/**
 * POST /payment/paystation/verify
 * Programmatic verification endpoint for admin / webhooks
 */
router.post("/payment/paystation/verify", async (req, res) => {
  try {
    const { invoice_number, trx_id } = req.body;

    if (!invoice_number) {
      return res.status(400).json({
        ok: false,
        message: "invoice_number is required",
      });
    }

    const result = await PaystationService.verifyPayment(invoice_number, trx_id);

    return res.json({
      ok: true,
      data: result,
    });
  } catch (error) {
    console.error("❌ PayStation verify error:", error);
    return res.status(500).json({
      ok: false,
      message: error instanceof Error ? error.message : "Verification failed",
    });
  }
});

export default router;
