"use client";

import React from "react";
import { Gift, Truck, CreditCard, X } from "lucide-react";

interface DeliveryAdvancePaymentModalProps {
  isOpen: boolean;
  deliveryCharge: number;
  discount: number;
  productTotal?: number;
  subtotal?: number;
  onSkip: () => void;
  onPayAdvance: () => void;
  isProcessing?: boolean;
}

export default function DeliveryAdvancePaymentModal({
  isOpen,
  deliveryCharge,
  discount,
  productTotal = 0,
  subtotal = 0,
  onSkip,
  onPayAdvance,
  isProcessing = false,
}: DeliveryAdvancePaymentModalProps) {
  if (!isOpen) return null;

  const advancePaymentAmount = Math.max(0, deliveryCharge - discount);
  // Total Due = Product price + (Delivery Charge - Discount)
  // The ৳100 discount ONLY applies to delivery charge, not products
  const totalDueAmount = subtotal + advancePaymentAmount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Top Decorative Header */}
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-linear-to-r from-yellow-400 via-amber-400 to-orange-500" />

        {/* Content */}
        <div className="p-6 sm:p-8 pt-8">
          
          {/* Gift Icon */}
          <div className="flex justify-center mb-4">
            <div className="relative">
              <Gift className="w-12 h-12 text-orange-500 animate-bounce" />
              <span className="absolute -top-2 -right-2 text-2xl animate-spin">✨</span>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight mb-2 text-center">
            একটু অপেক্ষা করুন! 🎉
          </h2>
          
          {/* Subtitle */}
          <p className="text-sm text-gray-600 text-center mb-6">
            আপনার জন্য বিশেষ একটি Offer আছে
          </p>

          {/* Main Offer Message */}
          <div className="bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 rounded-2xl p-6 border-2 border-yellow-200 mb-6">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Truck className="w-6 h-6 text-orange-600" />
              <span className="text-center">
                <p className="text-sm text-gray-700 font-semibold">Delivery Charge এখনই Pay করলে</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-orange-600">
                  ৳{discount} Discount পাবেন!
                </p>
              </span>
            </div>

            {/* Order Breakdown */}
            <div className="bg-white rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-700">
                <span>Delivery Charge:</span>
                <span className="font-semibold">৳{deliveryCharge || "loading..."}</span>
              </div>

              {subtotal > 0 && (
                <div className="flex justify-between text-gray-700 pb-2 border-b">
                  <span>Subtotal:</span>
                  <span className="font-semibold">৳{subtotal}</span>
                </div>
              )}

              <div className="flex justify-between text-orange-600 font-semibold">
                <span>Advance Discount:</span>
                <span>-৳{discount}</span>
              </div>

              <div className="border-t pt-2 flex justify-between text-lg font-bold text-gray-700">
                <span>Total Due Amount:</span>
                <span>৳{totalDueAmount}</span>
              </div>

              <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-lg p-3 mt-3 border border-emerald-200">
                <p className="text-xs text-gray-600 mb-2 font-semibold">💳 এখনই ডেলিভারি চার্জ পে করলে:</p>
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-800">আপনি পরিশোধ করবেন:</span>
                  <span className="text-2xl font-extrabold text-emerald-600">৳{advancePaymentAmount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Two Options */}
          <div className="space-y-3 mb-4">
            
            {/* Option 1: BEST OFFER - Primary Button */}
            <div className="relative">
              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                  ⭐ BEST OFFER
                </span>
              </div>
              
              <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-4 border-2 border-orange-300">
                <p className="text-sm font-semibold text-gray-800 mb-2">
                  💳 Delivery Charge Pay করুন
                </p>
                <p className="text-xs text-gray-600 mb-3">
                  & ৳{discount} Discount নিন
                </p>
                <button
                  onClick={onPayAdvance}
                  disabled={isProcessing}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold text-sm transition shadow-lg shadow-orange-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? "Processing..." : `💳 Pay ৳${advancePaymentAmount}`}
                </button>
              </div>
            </div>

            {/* Option 2: COD - Secondary Button */}
            <div className="bg-gray-50 rounded-2xl p-4 border-2 border-gray-200 hover:border-gray-300 transition">
              <p className="text-sm font-semibold text-gray-800 mb-2">
                🚚 Cash on Delivery
              </p>
              <p className="text-xs text-gray-600 mb-3">
                কোনো Advance Payment লাগবে না
              </p>
              <button
                onClick={onSkip}
                disabled={isProcessing}
                className="w-full py-3 px-4 rounded-xl border-2 border-gray-300 hover:border-gray-400 hover:bg-white text-gray-700 font-semibold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                🚚 Cash on Delivery-তে Order করুন
              </button>
            </div>
          </div>

          {/* Skip Link */}
          <button
            onClick={onSkip}
            className="w-full text-center text-xs text-gray-500 hover:text-gray-700 transition py-2"
          >
            পরে সিদ্ধান্ত নেব
          </button>
        </div>

        {/* Close Button */}
        <button
          onClick={onSkip}
          className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-xl transition"
        >
          <X className="w-5 h-5 text-gray-600" />
        </button>
      </div>
    </div>
  );
}
