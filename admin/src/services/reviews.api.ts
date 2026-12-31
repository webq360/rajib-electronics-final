import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQuery } from "./base";

export interface Review {
  _id: string;
  productSlug: string;
  name: string;
  image?: string;
  message: string;
  rating: number;
  status: "pending" | "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface ReviewsResponse {
  ok: boolean;
  data: {
    reviews: Review[];
    total: number;
    page: number;
    pages: number;
  };
}

export const reviewsApi = createApi({
  reducerPath: "reviewsApi",
  baseQuery,
  tagTypes: ["Reviews"],
  endpoints: (builder) => ({
    listReviews: builder.query<ReviewsResponse, { status?: string; productSlug?: string; page?: number }>({
      query: (p) => {
        const usp = new URLSearchParams();
        if (p?.status) usp.set("status", p.status);
        if (p?.productSlug) usp.set("productSlug", p.productSlug);
        if (p?.page) usp.set("page", String(p.page));
        return { url: `/admin/reviews?${usp.toString()}`, method: "GET" };
      },
      providesTags: ["Reviews"],
    }),
    createReview: builder.mutation<{ ok: boolean; data: Review }, Partial<Review>>({
      query: (body) => ({ url: `/admin/reviews`, method: "POST", body }),
      invalidatesTags: ["Reviews"],
    }),
    updateReview: builder.mutation<{ ok: boolean; data: Review }, { id: string } & Partial<Review>>({
      query: ({ id, ...body }) => ({ url: `/admin/reviews/${id}`, method: "PATCH", body }),
      invalidatesTags: ["Reviews"],
    }),
    deleteReview: builder.mutation<{ ok: boolean }, string>({
      query: (id) => ({ url: `/admin/reviews/${id}`, method: "DELETE" }),
      invalidatesTags: ["Reviews"],
    }),
  }),
});

export const {
  useListReviewsQuery,
  useCreateReviewMutation,
  useUpdateReviewMutation,
  useDeleteReviewMutation,
} = reviewsApi;
