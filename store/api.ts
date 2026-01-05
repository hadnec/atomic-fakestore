import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Product } from '../types';

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://fakestoreapi.com/' }),
  endpoints: (builder) => {
    const b = builder as { query: <Result, Arg>(arg: any) => any };
    return {
      getAllProducts: b.query<Product[], void>({
        query: () => 'products',
      }),
      getProductsByCategory: b.query<Product[], string>({
        query: (category) => `products/category/${category}`,
      }),
      getAllCategories: b.query<string[], void>({
        query: () => 'products/categories',
      }),
      getProductById: b.query<Product, string>({
        query: (id) => `products/${id}`,
      }),
    };
  },
});

export const {
  useGetAllProductsQuery,
  useGetProductsByCategoryQuery,
  useGetAllCategoriesQuery,
  useGetProductByIdQuery,
} = productsApi;