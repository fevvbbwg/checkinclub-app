import { useEffect } from 'react';

// 함수 정의(껍데기)는 살아있어야 MainScreen에서 에러가 안 납니다.
export function usePushToken() {
    useEffect(() => {
        // 내부는 비워두어 에러를 방지합니다.
        console.log('[PushToken] Push notification is currently disabled');
    }, []);

    // 만약 MainScreen에서 값을 구조 분해해서 쓴다면 빈 객체라도 반환해야 안전합니다.
    return {
        expoPushToken: null,
        notification: null,
    };
}


