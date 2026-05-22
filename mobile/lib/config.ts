import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Physical device: set EXPO_PUBLIC_API_URL in mobile/.env
 * Example: http://192.168.1.10:3000
 */
function resolveApiBase(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3000';
  }

  return 'http://localhost:3000';
}

export const API_BASE = resolveApiBase();
export const WS_BASE = API_BASE;
