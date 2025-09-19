// Environment configuration
export const ENV = {
  // API Configuration
  API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL || 'http://72.60.99.223:5000',
  API_TIMEOUT: parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '10000', 10),
  
  // App Configuration
  APP_NAME: process.env.EXPO_PUBLIC_APP_NAME || 'Khetiwala',
  APP_VERSION: process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
  
  // Token Configuration
  TOKEN_EXPIRY_BUFFER: parseInt(process.env.EXPO_PUBLIC_TOKEN_EXPIRY_BUFFER || '300000', 10), // 5 minutes
  
  // Development
  IS_DEV: __DEV__,
} as const;

// Validate required environment variables
export function validateEnv(): void {
  const requiredVars = ['EXPO_PUBLIC_API_BASE_URL'];
  
  for (const varName of requiredVars) {
    if (!process.env[varName]) {
      console.warn(`Warning: Environment variable ${varName} is not set. Using default value.`);
    }
  }
}

// Initialize environment validation
validateEnv();
