"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import OrderSuccessModal from "@/components/checkout/OrderSuccessModal";

interface OrderDetails {
  _id: string;
  orderNumber?: string;
  customer?: {
    name?: string;
    phone?: string;
    address?: string;
  };
  totals?: {
    grandTotal: number;
  };
}

export default function PaymentConfirmationPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderDetails, setOrderDetails] = useState<OrderDetails | null>(null);
  const [trxId, setTrxId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const paymentStatus = searchParams.get("payment");
    const orderIdParam = searchParams.get("order_id");
    const trxIdParam = searchParams.get("trx_id");

    if (paymentStatus === "success") {
      setOrderId(orderIdParam || "");
      setTrxId(trxIdParam || "");

      // Fetch order details
      if (orderIdParam) {
        fetchOrderDetails(orderIdParam);
      }
    } else if (paymentStatus === "failed") {
      setStatus("failed");
      setErrorMessage("Payment failed or was cancelled. Please try again.");
      toast.error("Payment failed");
    } else if (paymentStatus === "error") {
      setStatus("failed");
      const message = searchParams.get("message");
      setErrorMessage(
        message === "order_not_found"
          ? "Order not found. Please contact support."
          : "An error occurred during payment processing."
      );
      toast.error("Payment error");
    }
  }, [searchParams]);

  const fetchOrderDetails = async (orderId: string) => {
    try {
      const API =
        process.env.NEXT_PUBLIC_API_BASE_URL ||
        process.env.NEXT_PUBLIC_API_BASE ||
        "http://localhost:5000/api/v1";

      const res = await fetch(`${API}/orders/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.data) {
          setOrderDetails(data.data);
          setStatus("success");
          toast.success("Order Placed Successfully! 🎉");
        } else {
          throw new Error("Failed to fetch order details");
        }
      } else {
        throw new Error("Order not found");
      }
    } catch (error) {
      console.error("Error fetching order details:", error);
      setStatus("loading");
      // Still show success with basic info if fetch fails
      setOrderDetails({ _id: orderId, totals: { grandTotal: 0 } });
      setTimeout(() => {
        setStatus("success");
        toast.success("Order Placed Successfully! 🎉");
      }, 500);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50">
        <div className="text-center">
          <Loader2 className="w-16 h-16 text-[#167389] animate-spin mx-auto mb-4" />
          <p className="text-gray-600 text-lg">Processing your payment...</p>
        </div>
      </div>
    );
  }

  if (status === "success" && orderId && orderDetails) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 flex items-center justify-center p-4 py-8">
        <OrderSuccessModal
          isOpen={true}
          orderId={orderId}
          orderNumber={orderDetails.orderNumber}
          total={orderDetails.totals?.grandTotal || 0}
          paymentMethod="online"
          customerName={orderDetails.customer?.name}
          customerPhone={orderDetails.customer?.phone}
          customerAddress={orderDetails.customer?.address}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden text-center p-6 sm:p-8 animate-in zoom-in-95 duration-200">
        
        {/* Top Decorative Header */}
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-linear-to-r from-red-400 via-red-500 to-red-600" />

        {/* Animated Error Icon */}
        <div className="relative mx-auto w-20 h-20 sm:w-24 sm:h-24 mb-5 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-red-100/80 animate-pulse opacity-30" />
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-linear-to-tr from-red-500 to-red-400 text-white flex items-center justify-center shadow-lg shadow-red-500/25">
            <AlertCircle className="w-10 h-10 sm:w-12 sm:h-12" strokeWidth={2.5} />
          </div>
        </div>

        {/* Headings */}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
          পেমেন্ট ব্যর্থ ❌
        </h2>
        <p className="text-sm text-gray-600 max-w-sm mx-auto mb-2 leading-relaxed">
          আপনার পেমেন্ট এই সময় প্রসেস করা যায়নি।
        </p>
        <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6 leading-relaxed">
          {errorMessage || "দয়া করে আবার চেষ্টা করুন বা সমস্যা থাকলে সাপোর্টের সাথে যোগাযোগ করুন।"}
        </p>

        {/* Error Details Card */}
        <div className="bg-red-50/90 rounded-2xl p-4 sm:p-5 border border-red-200/70 text-left mb-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
              <AlertCircle className="w-4 h-4 text-red-600" />
            </div>
            <span className="text-sm font-semibold text-red-800">এটি কেন হয়েছে?</span>
          </div>
          <ul className="text-xs text-red-700 space-y-2 ml-11">
            <li>• পেমেন্ট গেটওয়ে কনফার্মেশন পায়নি</li>
            <li>• আপনি লেনদেন বাতিল করেছেন</li>
            <li>• নেটওয়ার্ক সংযোগে সমস্যা ছিল</li>
            <li>• আপনার পেমেন্ট পদ্ধতি প্রত্যাখ্যান করা হয়েছে</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col-reverse sm:flex-row gap-3">
          {/* Continue Shopping Button */}
          <button
            onClick={() => router.push("/products")}
            className="flex-1 py-3 px-4 rounded-xl border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700 font-semibold text-sm transition flex items-center justify-center gap-2 shadow-xs"
          >
            <span>কেনাকাটা চালিয়ে যান</span>
          </button>

          {/* Retry Payment Button */}
          <button
            onClick={() => router.push("/checkout")}
            className="flex-1 py-3 px-4 rounded-xl bg-[#167389] hover:bg-[#125f70] text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-md shadow-[#167389]/20"
          >
            <span>আবার চেষ্টা করুন</span>
          </button>
        </div>

        {/* Support Link */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-500">
            সাহায্য প্রয়োজন?{" "}
            <a href="/contact" className="text-[#167389] hover:underline font-semibold">
              সাপোর্টে যোগাযোগ করুন
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
