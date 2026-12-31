import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "./base";

export const stockFilterApi = createApi({
  reducerPath: "stockFilterApi",
  baseQuery,
  tagTypes: ["StockFilter"],
  endpoints: (builder) => ({
    getOutOfStockProducts: builder.query<{ data: Array<{ _id: string; title: string; stock: number; price: number; images?: string[] }> }, void>({
      query: () => ({ url: `/admin/stock/out-of-stock`, method: "GET" }),
      providesTags: ["StockFilter"],
    }),
    getLowStockProducts: builder.query<{ data: Array<{ _id: string; title: string; stock: number; price: number; images?: string[] }> }, { threshold?: number }>({
      query: (params) => {
        const usp = new URLSearchParams();
        if (params?.threshold) usp.set("threshold", String(params.threshold));
        return { url: `/admin/stock/low-stock?${usp.toString()}`, method: "GET" };
      },
      providesTags: ["StockFilter"],
    }),
  }),
});

export const { useGetOutOfStockProductsQuery, useGetLowStockProductsQuery } = stockFilterApi;