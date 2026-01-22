import apiClient from '../../../shared/utils/apiClient';
import type { RegisterRequest, LoginRequest, RegisterResponse, LoginResponse, User } from '../types/index';

export const authService = {
  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>('/auth/register', data);
    if (response.data.userId) {
      localStorage.setItem('userId', response.data.userId.toString());
      // Store user info for later use
      const userInfo: Partial<User> = {
        userId: response.data.userId,
        userName: data.username,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
      };
      localStorage.setItem('user', JSON.stringify(userInfo));
    }
    return response.data;
  },

  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', data);
    if (response.data.jwtTokent) {
      localStorage.setItem('authToken', response.data.jwtTokent);
      // Fetch user profile after successful login
      try {
        await authService.getMe();
      } catch (error) {
        console.error('Failed to fetch user profile after login:', error);
      }
    }
    return response.data;
  },

  getMe: async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/me');
    // Update stored user info with fresh data from server
    localStorage.setItem('user', JSON.stringify(response.data));
    if (response.data.userId) {
      localStorage.setItem('userId', response.data.userId.toString());
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('userId');
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('authToken');
  },

  getCurrentUser: (): Partial<User> | null => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
};
