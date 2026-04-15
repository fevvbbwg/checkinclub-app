import AsyncStorage from '@react-native-async-storage/async-storage';

const getItem = async (key: string): Promise<string | null> => {
    return await AsyncStorage.getItem(key);
};

const setItem = async (key: string, value: string): Promise<void> => {
    await AsyncStorage.setItem(key, value);
    console.log(`${key} 저장됨:`, value);
};

const removeItem = async (key: string): Promise<void> => {
    await AsyncStorage.removeItem(key);
    console.log(`${key} 삭제됨`);
};

const tokenStorage = {
    getItem,
    setItem,
    removeItem,
};

export default tokenStorage;