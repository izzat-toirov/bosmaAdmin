import apiClient from '../api/apiClient';
import type { Order } from '../types';

export const orderService = {
  // Fetch all orders
  getOrders: async (): Promise<Order[]> => {
    try {
      const response = await apiClient.get<any>('/orders');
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
      console.error('Error fetching orders:', error);
      throw error;
    }
  },

  // Get order by ID
  getOrderById: async (id: number): Promise<Order> => {
    try {
      const response = await apiClient.get<Order>(`/orders/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching order with id ${id}:`, error);
      throw error;
    }
  },

  // Update order status
  updateOrderStatus: async (
    id: number,
    status: 'PENDING' | 'PAID' | 'CANCELLED'
  ): Promise<Order> => {
    try {
      const response = await apiClient.patch<Order>(`/orders/${id}`, {
        status,
      });
      return response.data;
    } catch (error) {
      console.error(`Error updating order with id ${id}:`, error);
      throw error;
    }
  },

  // Delete order
  deleteOrder: async (id: number): Promise<void> => {
    try {
      await apiClient.delete(`/orders/${id}`);
    } catch (error) {
      console.error(`Error deleting order with id ${id}:`, error);
      throw error;
    }
  },
};
