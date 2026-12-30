import { graphqlRequest } from '../../../lib/graphqlClient';
import type { AuthPayload, CityInfo, RegisterInput, User } from '../types';

const USER_FIELDS = `
  id name email phone profilePictureUrl phoneVerified createdAt
`;

export async function fetchMe(skipUnauthenticatedHandler = true): Promise<User> {
  const data = await graphqlRequest<{ me: User }>(
    `query Me { me { ${USER_FIELDS} } }`,
    undefined,
    { skipUnauthenticatedHandler }
  );
  return data.me;
}

export async function fetchSupportedCities(): Promise<CityInfo[]> {
  const data = await graphqlRequest<{ supportedCities: CityInfo[] }>(
    `query SupportedCities { supportedCities { name isActive note } }`
  );
  return data.supportedCities;
}

export async function registerAccount(input: RegisterInput): Promise<AuthPayload> {
  const data = await graphqlRequest<{ register: AuthPayload }, { input: RegisterInput }>(
    `mutation Register($input: RegisterInput!) {
      register(input: $input) {
        accessToken
        refreshToken
        user { ${USER_FIELDS} }
      }
    }`,
    { input },
    { skipAuth: true, skipUnauthenticatedHandler: true }
  );
  return data.register;
}

export async function loginUser(email: string, password: string): Promise<AuthPayload> {
  const data = await graphqlRequest<{ login: AuthPayload }, { email: string; password: string }>(
    `mutation Login($email: String!, $password: String!) {
      login(email: $email, password: $password) {
        accessToken
        refreshToken
        user { ${USER_FIELDS} }
      }
    }`,
    { email, password },
    { skipAuth: true, skipUnauthenticatedHandler: true }
  );
  return data.login;
}

export async function logoutSession(): Promise<boolean> {
  const data = await graphqlRequest<{ logout: boolean }>(
    `mutation Logout { logout }`,
    undefined,
    { skipUnauthenticatedHandler: true }
  );
  return data.logout;
}

export async function requestPhoneOtp(phone?: string): Promise<boolean> {
  const data = await graphqlRequest<{ requestPhoneOtp: boolean }, { phone?: string }>(
    `mutation RequestPhoneOtp($phone: String) { requestPhoneOtp(phone: $phone) }`,
    phone ? { phone } : {}
  );
  return data.requestPhoneOtp;
}

export async function verifyPhoneOtp(phone: string, otp: string): Promise<boolean> {
  const data = await graphqlRequest<{ verifyPhoneOtp: boolean }, { phone: string; otp: string }>(
    `mutation VerifyPhoneOtp($phone: String!, $otp: String!) { verifyPhoneOtp(phone: $phone, otp: $otp) }`,
    { phone, otp }
  );
  return data.verifyPhoneOtp;
}

export async function updateProfile(params: {
  name?: string;
  profilePictureUrl?: string | null;
}): Promise<User> {
  const data = await graphqlRequest<
    { updateProfile: User },
    { name?: string; profilePictureUrl?: string | null }
  >(
    `mutation UpdateProfile($name: String, $profilePictureUrl: String) {
      updateProfile(name: $name, profilePictureUrl: $profilePictureUrl) { ${USER_FIELDS} }
    }`,
    params
  );
  return data.updateProfile;
}

export async function requestPasswordReset(email: string): Promise<boolean> {
  const data = await graphqlRequest<{ requestPasswordReset: boolean }, { email: string }>(
    `mutation RequestPasswordReset($email: String!) { requestPasswordReset(email: $email) }`,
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
    `mutation ResetPassword($email: String!, $otp: String!, $newPassword: string!) {
      resetPassword(email: $email, otp: $otp, newPassword: $newPassword)
    }`,
    { email, otp, newPassword },
    { skipAuth: true, skipUnauthenticatedHandler: true }
  );
  return data.resetPassword;
}

export async function deleteMyAccount(password: string, reason?: string): Promise<boolean> {
  const data = await graphqlRequest<
    { deleteMyAccount: boolean },
    { password: string; reason?: string }
  >(
    `mutation DeleteMyAccount($password: String!, $reason: String) {
      deleteMyAccount(password: $password, reason: $reason)
    }`,
    { password, reason },
    { skipUnauthenticatedHandler: true }
  );
  return data.deleteMyAccount;
}
