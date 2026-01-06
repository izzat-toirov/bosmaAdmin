import apiClient from '../api/apiClient';
import type { Product, NewProduct } from '../types';

export const productService = {
  // Fetch all products
  getProducts: async (): Promise<Product[]> => {
    try {
      const response = await apiClient.get<any>('/products');
      // Handle nested data structure: { data: [...], meta: {...} }
      if (
        response.data &&
        typeof response.data === 'object' &&
        'data' in response.data
      ) {
        return Array.isArray(response.data.data) ? response.data.data : [];
      }
      // Fallback to direct array access
      return Array.isArray(response.data) ? response.data : [];
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },

  // Get product by ID
  getProductById: async (id: number): Promise<Product> => {
    try {
      const response = await apiClient.get<Product>(`/products/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching product with id ${id}:`, error);
      throw error;
    }
  },

  // Create a new product
  createProduct: async (productData: NewProduct): Promise<Product> => {
    try {
      const formData = new FormData();

      // Append basic product data
      formData.append('name', productData.name);
      formData.append('description', productData.description);
      formData.append('category', productData.category);

      // Append images if they exist
      if (
        productData.frontImage &&
        typeof productData.frontImage !== 'string'
      ) {
        formData.append('frontImage', productData.frontImage);
      }
      if (productData.backImage && typeof productData.backImage !== 'string') {
        formData.append('backImage', productData.backImage);
      }

      // Append variants as JSON string
      formData.append('variants', JSON.stringify(productData.variants));

      const response = await apiClient.post<Product>('/products', formData);
      return response.data;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  },

  // Update product
  updateProduct: async (
    id: number,
    productData: Partial<Product>
  ): Promise<Product> => {
    try {
      const formData = new FormData();

      // Append basic product data if present
      if (productData.name) formData.append('name', productData.name);
      if (productData.description)
        formData.append('description', productData.description);
      if (productData.category)
        formData.append('category', productData.category);

      // Append images if they exist and are not strings (meaning they're new files)
      if (
        productData.frontImage &&
        typeof productData.frontImage !== 'string'
      ) {
        formData.append('frontImage', productData.frontImage);
      }
      if (productData.backImage && typeof productData.backImage !== 'string') {
        formData.append('backImage', productData.backImage);
      }

      // Append variants as JSON string if present
      if (productData.variants) {
        formData.append('variants', JSON.stringify(productData.variants));
      }

      const response = await apiClient.put<Product>(
        `/products/${id}`,
        formData
      );
      return response.data;
    } catch (error) {
      console.error(`Error updating product with id ${id}:`, error);
      throw error;
    }
  },

  // Delete product
  deleteProduct: async (id: number): Promise<void> => {
    try {
      await apiClient.delete(`/products/${id}`);
    } catch (error) {
      console.error(`Error deleting product with id ${id}:`, error);
      throw error;
    }
  },
};
