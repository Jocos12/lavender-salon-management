import api from '@/lib/api';
import { setToken } from '@/lib/auth';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  role: string;
  userId: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

export interface RequestOtpResponse {
  sent: boolean;
  message?: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

/** Step 1: Request OTP - validates credentials and sends OTP to email */
export async function requestOtpApi(data: LoginRequest): Promise<RequestOtpResponse> {
  const res = await api.post<RequestOtpResponse>('/auth/request-otp', data);
  return res.data;
}

/** Step 2: Verify OTP - returns JWT on success */
export async function verifyOtpApi(data: VerifyOtpRequest): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>('/auth/verify-otp', data);
  setToken(res.data.token);
  return res.data;
}

export async function loginApi(data: LoginRequest): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>('/auth/login', data);
  setToken(res.data.token);
  return res.data;
}

export async function registerApi(data: RegisterRequest): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>('/auth/register', data);
  setToken(res.data.token);
  return res.data;
}

/** Debug: returns what the backend sees for the current token (principal, authorities) */
export async function getAuthMe(): Promise<{ authenticated: boolean; principal?: string; authorities?: string[] }> {
  const res = await api.get<{ authenticated: boolean; principal?: string; authorities?: string[] }>('/auth/me');
  return res.data;
}
