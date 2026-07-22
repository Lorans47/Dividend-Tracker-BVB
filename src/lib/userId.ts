import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@dividend_tracker/user_id';

const genUuid = (): string =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });

let cached: string | null = null;

export const getUserId = async (): Promise<string> => {
  if (cached) return cached;
  const existing = await AsyncStorage.getItem(KEY);
  if (existing) {
    cached = existing;
    return existing;
  }
  const fresh = genUuid();
  await AsyncStorage.setItem(KEY, fresh);
  cached = fresh;
  return fresh;
};
