import {
  CONTINUE_WITH_GOOGLE_MUTATION,
  DELETE_MY_ACCOUNT_MUTATION,
  LOGIN_MUTATION,
  LOGOUT_MUTATION,
  ME_QUERY,
  REGISTER_MUTATION,
  REQUEST_EMAIL_OTP_MUTATION,
  REQUEST_PASSWORD_RESET_MUTATION,
  RESET_PASSWORD_MUTATION,
  SUPPORTED_CITIES_QUERY,
  UPDATE_PROFILE_MUTATION,
  VERIFY_EMAIL_OTP_MUTATION,
} from '../../../graphql/authQueries';
import { ApiError, graphqlRequest } from '../../../lib/graphqlClient';
import type { AuthPayload, CityInfo, RegisterInput, User } from '../types';

export async function fetchMe(skipUnauthenticatedHandler = true): Promise<User> {
  const data = await graphqlRequest<{ me: User }>(ME_QUERY, undefined, {
    skipUnauthenticatedHandler,
  });
  if (!data?.me) {
    throw new ApiError('User profile not found.', 'NOT_FOUND');
  }
  return data.me;
}

export async function fetchSupportedCities(): Promise<CityInfo[]> {
  const data = await graphqlRequest<{ supportedCities: CityInfo[] }>(SUPPORTED_CITIES_QUERY);
  return Array.isArray(data?.supportedCities) ? data.supportedCities : [];
}

export async function registerAccount(input: RegisterInput): Promise<AuthPayload> {
  const data = await graphqlRequest<{ register: AuthPayload }, { input: RegisterInput }>(
    REGISTER_MUTATION,
    { input },
    { skipAuth: true, skipUnauthenticatedHandler: true }
  );
  if (!data?.register?.accessToken) {
    throw new ApiError('Registration returned empty session data.', 'INTERNAL_ERROR');
  }
  return data.register;
}

export async function loginUser(email: string, password: string): Promise<AuthPayload> {
  const data = await graphqlRequest<{ login: AuthPayload }, { email: string; password: string }>(
    LOGIN_MUTATION,
    { email, password },
    { skipAuth: true, skipUnauthenticatedHandler: true }
  );
  if (!data?.login?.accessToken) {
    throw new ApiError('Login returned empty session data.', 'INTERNAL_ERROR');
  }
  return data.login;
}

export async function continueWithGoogle(idToken: string): Promise<AuthPayload> {
  const data = await graphqlRequest<{ continueWithGoogle: AuthPayload }, { idToken: string }>(
    CONTINUE_WITH_GOOGLE_MUTATION,
    { idToken },
    { skipAuth: true, skipUnauthenticatedHandler: true }
  );
  if (!data?.continueWithGoogle?.accessToken) {
    throw new ApiError('Google Sign-In returned empty session data.', 'INTERNAL_ERROR');
  }
  return data.continueWithGoogle;
}

export async function logoutSession(): Promise<boolean> {
  const data = await graphqlRequest<{ logout: boolean }>(LOGOUT_MUTATION, undefined, {
    skipUnauthenticatedHandler: true,
  });
  return data.logout;
}

export async function requestEmailOtp(): Promise<boolean> {
  const data = await graphqlRequest<{ requestEmailOtp: boolean }>(REQUEST_EMAIL_OTP_MUTATION);
  return data.requestEmailOtp;
}

export async function verifyEmailOtp(otp: string): Promise<boolean> {
  const data = await graphqlRequest<{ verifyEmailOtp: boolean }, { otp: string }>(
    VERIFY_EMAIL_OTP_MUTATION,
    { otp }
  );
  return data.verifyEmailOtp;
}

export async function updateProfile(params: {
  name?: string;
  profilePictureUrl?: string | null;
  phone?: string;
}): Promise<User> {
  const data = await graphqlRequest<
    { updateProfile: User },
    { name?: string; profilePictureUrl?: string | null; phone?: string }
  >(UPDATE_PROFILE_MUTATION, params);
  return data.updateProfile;
}

export async function requestPasswordReset(email: string): Promise<boolean> {
  const data = await graphqlRequest<{ requestPasswordReset: boolean }, { email: string }>(
    REQUEST_PASSWORD_RESET_MUTATION,
    { email },
    { skipAuth: true, skipUnauthenticatedHandler: true }
  );
  return data.requestPasswordReset;
}

export async function resetPassword(
  email: string,
  otp: string,
  newPassword: string
): Promise<boolean> {
  const data = await graphqlRequest<
    { resetPassword: boolean },
    { email: string; otp: string; newPassword: string }
  >(
    RESET_PASSWORD_MUTATION,
    { email, otp, newPassword },
    { skipAuth: true, skipUnauthenticatedHandler: true }
  );
  return data.resetPassword;
}

export async function deleteMyAccount(params: {
  password?: string;
  googleIdToken?: string;
  reason?: string;
}): Promise<boolean> {
  const data = await graphqlRequest<
    { deleteMyAccount: boolean },
    { password?: string; googleIdToken?: string; reason?: string }
  >(DELETE_MY_ACCOUNT_MUTATION, params, { skipUnauthenticatedHandler: true });
  return data.deleteMyAccount;
}
