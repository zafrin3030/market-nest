export const API_CONFIG = {
  /** Base URL for future Spring Boot backend integration */
  baseUrl: 'http://localhost:8080/api',
  /** Toggle to false once live Spring Boot endpoints are connected */
  useDemoData: true,
  storageKey: 'grocerygo_state_v2',
  langStorageKey: 'marketnest_lang',
} as const;
