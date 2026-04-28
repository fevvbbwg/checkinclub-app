import * as SecureStore from 'expo-secure-store';

const getItem = async (key: string): Promise<string | null> => {
    return await SecureStore.getItemAsync(key);
};

const setItem = async (key: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(key, value);
    console.log(`${key} 저장됨:`, value);
};

const removeItem = async (key: string): Promise<void> => {
    await SecureStore.deleteItemAsync(key);
    console.log(`${key} 삭제됨`);
};

const tokenStorage = {
    getItem,
    setItem,
    removeItem,
};

export default tokenStorage;