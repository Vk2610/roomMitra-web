export const USER_FIELDS = `
  id name email phone profilePictureUrl emailVerified createdAt
`;

export const ME_QUERY = /* GraphQL */ `
  query Me {
    me { ${USER_FIELDS} }
  }
`;

export const SUPPORTED_CITIES_QUERY = /* GraphQL */ `
  query SupportedCities {
    supportedCities {
      name
      isActive
      note
    }
  }
`;

export const REGISTER_MUTATION = /* GraphQL */ `
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      accessToken
      refreshToken
      user { ${USER_FIELDS} }
    }
  }
`;

export const LOGIN_MUTATION = /* GraphQL */ `
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      accessToken
      refreshToken
      user { ${USER_FIELDS} }
    }
  }
`;

export const LOGOUT_MUTATION = /* GraphQL */ `
  mutation Logout {
    logout
  }
`;

export const REQUEST_EMAIL_OTP_MUTATION = /* GraphQL */ `
  mutation RequestEmailOtp {
    requestEmailOtp
  }
`;

export const VERIFY_EMAIL_OTP_MUTATION = /* GraphQL */ `
  mutation VerifyEmailOtp($otp: String!) {
    verifyEmailOtp(otp: $otp)
  }
`;

export const UPDATE_PROFILE_MUTATION = /* GraphQL */ `
  mutation UpdateProfile($name: String, $profilePictureUrl: String) {
    updateProfile(name: $name, profilePictureUrl: $profilePictureUrl) { ${USER_FIELDS} }
  }
`;

export const REQUEST_PASSWORD_RESET_MUTATION = /* GraphQL */ `
  mutation RequestPasswordReset($email: String!) {
    requestPasswordReset(email: $email)
  }
`;

export const RESET_PASSWORD_MUTATION = /* GraphQL */ `
  mutation ResetPassword($email: String!, $otp: String!, $newPassword: String!) {
    resetPassword(email: $email, otp: $otp, newPassword: $newPassword)
  }
`;

export const DELETE_MY_ACCOUNT_MUTATION = /* GraphQL */ `
  mutation DeleteMyAccount($password: String!, $reason: String) {
    deleteMyAccount(password: $password, reason: $reason)
  }
`;
