const getItem = async (key: string) => {
    return null; // TODO: 나중에 실제 저장소에서 가져오기
};

const setItem = async (key: string, value: string) => {
    console.log(`${key} 저장됨:`, value);
};

const removeItem = async (key: string) => {
    console.log(`${key} 삭제됨`);
};

const tokenStorage = {
    getItem,
    setItem,
    removeItem,
};

export default tokenStorage;
