import apiClient from '../api/apiClient';
import type { User } from '../types';

export const userService = {
  // Fetch all users
  getUsers: async (): Promise<User[]> => {
    try {
      const response = await apiClient.get<any>('/users');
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
      console.error('Error fetching users:', error);
      throw error;
    }
  },

  // Get user by ID
  getUserById: async (id: number): Promise<User> => {
    try {
      const response = await apiClient.get<User>(`/users/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching user with id ${id}:`, error);
      throw error;
    }
  },

  // Create a new user
  createUser: async (userData: Omit<User, 'id'>): Promise<User> => {
    try {
      const response = await apiClient.post<User>('/users', userData);
      return response.data;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  },

  // Update user
  updateUser: async (id: number, userData: Partial<User>): Promise<User> => {
    try {
      const response = await apiClient.put<User>(`/users/${id}`, userData);
      return response.data;
    } catch (error) {
      console.error(`Error updating user with id ${id}:`, error);
      throw error;
    }
  },

  // Delete user
  deleteUser: async (id: number): Promise<void> => {
    try {
      await apiClient.delete(`/users/${id}`);
    } catch (error) {
      console.error(`Error deleting user with id ${id}:`, error);
      throw error;
    }
  },
};
