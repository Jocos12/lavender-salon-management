import { jwtDecode } from 'jwt-decode';

interface DecodedToken {
  user_id?: number;
  userId?: number;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  exp: number;
}

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

export const setToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('token', token);
};

export const removeToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
};

export const decodeToken = (token: string): DecodedToken | null => {
  try {
    return jwtDecode<DecodedToken>(token);
  } catch {
    try {
      return JSON.parse(atob(token)) as DecodedToken;
    } catch {
      return null;
    }
  }
};

export const isTokenExpired = (token: string): boolean => {
  const decoded = decodeToken(token);
  if (!decoded) return true;
  return (decoded.exp || 0) * 1000 < Date.now();
};

export const getCurrentUser = (): DecodedToken | null => {
  const token = getToken();
  if (!token || isTokenExpired(token)) {
    removeToken();
    return null;
  }
  const decoded = decodeToken(token);
  if (decoded && typeof decoded.user_id === 'undefined' && typeof decoded.userId !== 'undefined') {
    (decoded as DecodedToken).user_id = decoded.userId;
  }
  return decoded;
};

export const isAuthenticated = (): boolean => {
  const token = getToken();
  return !!token && !isTokenExpired(token);
};

export const hasRole = (role: string): boolean => {
  const user = getCurrentUser();
  return user?.role?.toLowerCase() === role?.toLowerCase();
};

/** Step 1: Request OTP - sends verification code to email */
export const requestLoginOtp = async (
  email: string,
  password: string
): Promise<{ success: boolean; error?: string }> => {
  try {
    const { requestOtpApi } = await import('@/lib/api/auth');
    await requestOtpApi({ email, password });
    return { success: true };
  } catch (err: unknown) {
    const msg = err && typeof err === 'object' && 'response' in err
      ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
      : null;
    return {
      success: false,
      error: msg || 'Invalid email or password.',
    };
  }
};

/** Step 2: Verify OTP and complete login */
export const verifyLoginOtp = async (
  email: string,
  otp: string
): Promise<{ success: boolean; token?: string; role?: string; error?: string }> => {
  try {
    const { verifyOtpApi } = await import('@/lib/api/auth');
    const res = await verifyOtpApi({ email, otp });
    return {
      success: true,
      token: res.token,
      role: res.role?.toLowerCase(),
    };
  } catch (err: unknown) {
    const msg = err && typeof err === 'object' && 'response' in err
      ? (err as { response?: { data?: { error?: string } } }).response?.data?.error
      : null;
    return {
      success: false,
      error: msg || 'Invalid or expired verification code. Please try again.',
    };
  }
};


export const getDashboardRoute = (role: string): string => {
  const r = role?.toLowerCase();
  switch (r) {
      case 'admin':
      case 'manager':
      return '/dashboard/admin';
    case 'manager':
      return '/dashboard/admin';
    case 'cashier':
      return '/dashboard/cashier';
    case 'stylist':
      return '/dashboard/stylist';
    case 'customer':
      return '/dashboard/customer';
    default:
      return '/dashboard/customer';
  }
};
