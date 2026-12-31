import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "./base";

export const inventoryStatsApi = createApi({
  reducerPath: "inventoryStatsApi",
  baseQuery,
  tagTypes: ["InventoryStats"],
  endpoints: (builder) => ({
    getStockOverview: builder.query<{ data: { totalProducts: number; outOfStock: number; lowStock: number; totalValue: number } }, { threshold?: number }>({
      query: (params) => {
        const usp = new URLSearchParams();
        if (params?.threshold) usp.set("threshold", String(params.threshold));
        return { url: `/admin/stock/overview?${usp.toString()}`, method: "GET" };
      },
      providesTags: ["InventoryStats"],
    }),
  }),
});

export const { useGetStockOverviewQuery } = inventoryStatsApi;