import { env } from "../env.js";

export interface PaystationConfig {
  merchantId: string;
  password: string;
  baseUrl: string;
  isSandbox?: boolean;
}

export interface PaystationInitiateParams {
  invoice_number: string;
  payment_amount: number | string;
  cust_name: string;
  cust_phone: string;
  cust_email?: string;
  cust_address?: string;
  callback_url: string;
  reference?: string;
  checkout_items?: string;
  currency?: string;
  opt_a?: string;
  opt_b?: string;
}

export interface PaystationCreatePaymentResponse {
  status_code: string | number;
  status: string;
  message?: string;
  payment_url?: string;
  invoice_number?: string;
  data?: any;
}

export interface PaystationVerifyResponse {
  status_code: string | number;
  status: string;
  message?: string;
  data?: {
    invoice_number?: string;
    trx_status?: string;
    status?: string;
    trx_id?: string;
    payment_amount?: string | number;
    order_date_time?: string;
    payment_method?: string;
    payer_mobile_no?: string;
    [key: string]: any;
  };
}

export class PaystationService {
  /**
   * Retrieves active configuration from environment variables
   */
  public static getConfig(): PaystationConfig {
    const merchantId = env.PAYSTATION_MERCHANT_ID || "";
    const password = env.PAYSTATION_PASSWORD || "";
    const isSandbox = env.PAYSTATION_IS_SANDBOX || false;
    const baseUrl =
      env.PAYSTATION_BASE_URL ||
      (isSandbox
        ? "https://sandbox.paystation.com.bd"
        : "https://api.paystation.com.bd");

    return {
      merchantId,
      password,
      baseUrl: baseUrl.replace(/\/+$/, ""),
      isSandbox,
    };
  }

  /**
   * Initiates payment on PayStation (/initiate-payment) as per Postman collection
   */
  public static async createPayment(
    params: PaystationInitiateParams,
    config?: PaystationConfig
  ): Promise<{ paymentUrl: string; invoiceNumber: string; raw: any }> {
    const conf = config || this.getConfig();

    if (!conf.merchantId || !conf.password) {
      throw new Error(
        "PayStation credentials missing! Please configure PAYSTATION_MERCHANT_ID and PAYSTATION_PASSWORD."
      );
    }

    const endpoint = `${conf.baseUrl}/initiate-payment`;

    // Create form-data payload matching Postman collection
    const formData = new FormData();
    formData.append("invoice_number", String(params.invoice_number));
    formData.append("currency", params.currency || "BDT");
    formData.append("payment_amount", String(params.payment_amount));
    formData.append("reference", params.reference || String(params.invoice_number));
    formData.append("cust_name", params.cust_name || "Customer");
    formData.append("cust_phone", params.cust_phone || "01700000000");
    formData.append("cust_email", params.cust_email || "customer@rajibelectronics.com");
    formData.append("cust_address", params.cust_address || "Bangladesh");
    formData.append("callback_url", params.callback_url);
    formData.append("checkout_items", params.checkout_items || "Rajib Electronics Order");
    formData.append("merchantId", conf.merchantId);
    formData.append("password", conf.password);
    if (params.opt_a) formData.append("opt_a", params.opt_a);
    if (params.opt_b) formData.append("opt_b", params.opt_b);

    console.log(`[PayStation] Initiating payment at: ${endpoint}`, {
      invoice_number: params.invoice_number,
      payment_amount: params.payment_amount,
      merchantId: conf.merchantId,
      callback_url: params.callback_url,
    });

    const response = await fetch(endpoint, {
      method: "POST",
      body: formData,
    });

    const responseText = await response.text();
    console.log("[PayStation] initiate-payment raw response:", responseText);

    let data: any;
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(`Invalid JSON response from PayStation: ${responseText}`);
    }

    const isSuccess =
      String(data.status_code) === "200" ||
      data.status?.toLowerCase() === "success" ||
      !!data.payment_url;

    if (!isSuccess || !data.payment_url) {
      throw new Error(
        data.message ||
          `PayStation initiate-payment failed (status_code: ${data.status_code || response.status})`
      );
    }

    return {
      paymentUrl: data.payment_url,
      invoiceNumber: data.invoice_number || params.invoice_number,
      raw: data,
    };
  }

  /**
   * Verifies the transaction status using PayStation Transaction Status API (/transaction-status)
   */
  public static async verifyPayment(
    invoice_number: string,
    trx_id?: string,
    config?: PaystationConfig
  ): Promise<{ isPaid: boolean; trxId?: string; raw: any }> {
    const conf = config || this.getConfig();

    if (!conf.merchantId) {
      throw new Error("PayStation merchantId is required for transaction status check.");
    }

    const endpoint = `${conf.baseUrl}/transaction-status`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
      merchantId: conf.merchantId,
    };

    const payload = JSON.stringify({
      invoice_number: String(invoice_number),
    });

    console.log(`[PayStation] Checking transaction status at: ${endpoint}`, {
      invoice_number,
      merchantId: conf.merchantId,
    });

    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: payload,
    });

    const responseText = await response.text();
    console.log("[PayStation] transaction-status response:", responseText);

    let data: any;
    try {
      data = JSON.parse(responseText);
    } catch {
      throw new Error(`Invalid JSON response from PayStation: ${responseText}`);
    }

    const isCode200 = String(data.status_code) === "200";
    const statusText = (
      data.data?.trx_status ||
      data.data?.status ||
      data.status ||
      ""
    ).toLowerCase();

    const isPaid =
      isCode200 &&
      (statusText === "success" ||
        statusText === "successful" ||
        statusText === "completed" ||
        statusText === "paid");

    const foundTrxId = data.data?.trx_id || trx_id;

    return {
      isPaid,
      trxId: foundTrxId,
      raw: data,
    };
  }
}
