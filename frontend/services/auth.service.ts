import apiClient from '../lib/api';
import { User } from '../types';

export const authService = {
  /**
   * Log in user and retrieve token and details.
   */
  async login(email: string, password?: string): Promise<{ user: User; token: string; refreshToken: string }> {
    const response = await apiClient.post('/auth/login', {
      email: email.toLowerCase().trim(),
      password,
    });
    return response.data;
  },

  /**
   * Log out user.
   */
  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  /**
   * Request password reset OTP.
   */
  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post('/auth/forgot-password', {
      email: email.toLowerCase().trim(),
    });
    return response.data;
  },

  /**
   * Verify password reset OTP code.
   */
  async verifyOTP(email: string, code: string): Promise<{ success: boolean; token: string }> {
    const response = await apiClient.post('/auth/verify-otp', {
      email: email.toLowerCase().trim(),
      code,
    });
    return response.data;
  },

  /**
   * Reset user password using verified OTP token.
   */
  async resetPassword(password: string, token: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post('/auth/reset-password', {
      password,
      token,
    });
    return response.data;
  },

  /**
   * Change user password (authenticated user).
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post('/auth/change-password', {
      oldPassword,
      newPassword,
    });
    return response.data;
  }
};

export default authService;
