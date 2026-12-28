export const API_CONFIG = {
  baseUrl: 'http://localhost:8080/api/v1',
  endpoints: {
    businesses: '/businesses',
    categories: '/product-categories',
    products: '/products',
    authRegister: '/auth/register',
    authLogin: '/auth/login',
    authOtpRequest: '/auth/otp/request',
    authOtpVerify: '/auth/otp/verify',
    authMe: '/auth/me',
    cart: '/cart',
    wishlist: '/wishlist',
    businessApplications: '/business-applications',
  },
  langStorageKey: 'marketnest_lang',
} as const;
