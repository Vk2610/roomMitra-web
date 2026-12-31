export const USER_FIELDS = `
  id name email phone profilePictureUrl emailVerified hasPassword createdAt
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

export const CONTINUE_WITH_GOOGLE_MUTATION = /* GraphQL */ `
  mutation ContinueWithGoogle($idToken: String!) {
    continueWithGoogle(idToken: $idToken) {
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
  mutation UpdateProfile($name: String, $profilePictureUrl: String, $phone: String) {
    updateProfile(name: $name, profilePictureUrl: $profilePictureUrl, phone: $phone) { ${USER_FIELDS} }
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
  mutation DeleteMyAccount($password: String, $googleIdToken: String, $reason: String) {
    deleteMyAccount(password: $password, googleIdToken: $googleIdToken, reason: $reason)
  }
`;
