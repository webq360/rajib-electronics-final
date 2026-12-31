"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Home, Package, ArrowRight, Sparkles, Copy, Check } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

interface OrderSuccessModalProps {
  isOpen: boolean;
  onClose?: () => void;
  orderId: string;
  orderNumber?: string;
  total: number;
  paymentMethod: "cod" | "online";
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
}

export default function OrderSuccessModal({
  isOpen,
  orderId,
  orderNumber,
  total,
  paymentMethod,
  customerName,
  customerPhone,
}: OrderSuccessModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyId = () => {
    if (!orderId) return;
    navigator.clipboard.writeText(orderId);
    setCopied(true);
    toast.success("Order ID copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const invoiceUrl = orderId ? `/invoices/guest/${orderId}` : "/orders";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden text-center p-6 sm:p-8 animate-in zoom-in-95 duration-200">
        
        {/* Top Decorative Header */}
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-linear-to-r from-emerald-400 via-[#167389] to-[#125f70]" />

        {/* Animated Celebration Icon */}
        <div className="relative mx-auto w-20 h-20 sm:w-24 sm:h-24 mb-5 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-emerald-100/80 animate-ping opacity-30" />
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-linear-to-tr from-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25">
            <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12" strokeWidth={2.5} />
          </div>
          <div className="absolute -top-1 -right-1 bg-amber-400 text-white p-1 rounded-full shadow-md animate-bounce">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        {/* Headings */}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-[#167389] to-[#125f70] tracking-tight mb-2">
          অর্ডার সফলভাবে প্লেস হয়েছে! 🎉
        </h2>
        <p className="text-sm text-gray-600 max-w-sm mx-auto mb-6 leading-relaxed">
          <strong className="text-gray-800">রাজিব ইলেকট্রনিক্স</strong> এর সাথে কেনাকাটা করার জন্য ধন্যবাদ। আপনার অর্ডার গ্রহণ করা হয়েছে এবং প্রক্রিয়া করা হচ্ছে।
        </p>

        {/* Order Details Card */}
        <div className="bg-gray-50/90 rounded-2xl p-4 sm:p-5 border border-gray-200/70 text-left mb-6 space-y-3 text-xs sm:text-sm">
          {/* Order ID */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-gray-200/80">
            <span className="text-gray-500 font-medium">অর্ডার নম্বর</span>
            <div className="flex items-center gap-1.5 font-mono font-bold text-gray-900">
              <span className="truncate max-w-[160px] sm:max-w-[200px]">#{orderNumber || orderId}</span>
              <button
                type="button"
                onClick={handleCopyId}
                className="p-1 text-gray-400 hover:text-[#167389] transition rounded"
                title="কপি করুন"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Total Amount */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-gray-200/80">
            <span className="text-gray-500 font-medium">মোট টাকা</span>
            <span className="text-base font-bold text-[#167389]">
              ৳{Number(total || 0).toFixed(2)}
            </span>
          </div>

          {/* Payment Method */}
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-gray-200/80">
            <span className="text-gray-500 font-medium">পেমেন্ট পদ্ধতি</span>
            <span className="font-semibold text-gray-800 flex items-center gap-1">
              {paymentMethod === "online" ? "💳 অনলাইন পেমেন্ট (PayStation)" : "💵 ক্যাশ অন ডেলিভারি"}
            </span>
          </div>

          {/* Customer Details */}
          {(customerName || customerPhone) && (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-gray-500 font-medium">গ্রাহক</span>
              <span className="font-medium text-gray-800 text-right truncate">
                {customerName} {customerPhone ? `(${customerPhone})` : ""}
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons: Linked Up */}
        <div className="flex flex-col-reverse sm:flex-row gap-3">
          {/* Back to Home Button */}
          <Link
            href="/"
            className="flex-1 py-3 px-4 rounded-xl border border-gray-300 hover:border-gray-400 hover:bg-gray-50 text-gray-700 font-semibold text-sm transition flex items-center justify-center gap-2 shadow-xs"
          >
            <Home className="w-4 h-4 text-gray-500" />
            <span>হোমে ফিরুন</span>
          </Link>

          {/* Go to Order Button */}
          <Link
            href={invoiceUrl}
            className="flex-1 py-3 px-4 rounded-xl bg-[#167389] hover:bg-[#125f70] text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-md shadow-[#167389]/20"
          >
            <Package className="w-4 h-4" />
            <span>অর্ডার দেখুন</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}
