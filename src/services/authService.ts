import type { LoginCredentials, LoginResponse } from '../types';
import apiClient from '../api/apiClient';

export const authService = {
  // Login user
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    try {
      const response = await apiClient.post<LoginResponse>(
        '/auth/login',
        credentials
      );

      // Check response status
      if (response.status !== 200 && response.status !== 201) {
        throw new Error(`Login failed with status: ${response.status}`);
      }

      console.log('DEBUG LOGIN RESPONSE:', response.data);

      // Temporary alert to see exactly what the backend sends
      // alert(JSON.stringify(response.data));

      // Extract token from response - check multiple possible field names
      // Type assertion to any to access potentially non-standard fields
      const responseData = response.data as any;
      const token =
        responseData.token ||
        responseData.access_token ||
        responseData.accessToken ||
        responseData.data?.token ||
        responseData.data?.accessToken;
      console.log('Extracted token:', token);

      // Check if the response contains the expected token
      if (!response.data || !token) {
        console.error('Token missing in response');
        throw new Error('Login failed: Token missing from server response');
      }

      // Save the data to localStorage BEFORE returning
      localStorage.setItem('token', token);
      localStorage.setItem(
        'role',
        responseData.role ||
          responseData.user?.role ||
          responseData.data?.role ||
          'ADMIN'
      );
      localStorage.setItem(
        'fullName',
        responseData.fullName ||
          responseData.user?.fullName ||
          responseData.data?.fullName ||
          'Admin User'
      );
      localStorage.setItem(
        'userId',
        responseData.id?.toString() ||
          responseData.user?.id?.toString() ||
          responseData.data?.id?.toString() ||
          '0'
      );

      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  // Logout user
  logout: (): void => {
    localStorage.clear();
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('token');
    console.log('authService.isAuthenticated - token:', token);
    // Return false if token is null, undefined, or the string 'undefined'
    return !!(token && token !== 'undefined');
  },

  // Get user role
  getUserRole: (): string | null => {
    return localStorage.getItem('role');
  },

  // Get user full name
  getUserFullName: (): string | null => {
    return localStorage.getItem('fullName');
  },
};
