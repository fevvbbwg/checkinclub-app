import { VehicleLevelData } from '../types/vehicle';

export const VEHICLE_LEVELS: VehicleLevelData[] = [
    { level: 1, name: "낡은 장난감 카트", requiredExp: 0 },
    { level: 2, name: "클래식 카트", requiredExp: 150 },
    { level: 3, name: "스쿠터", requiredExp: 400 },
    { level: 4, name: "소형 해치백", requiredExp: 800 },
    { level: 5, name: "무난한 세단", requiredExp: 1400 },
    { level: 6, name: "스포티한 쿠페", requiredExp: 2200 },
    { level: 7, name: "오프로드 SUV", requiredExp: 3200 },
    { level: 8, name: "최고급 스포츠카", requiredExp: 4500 },
    { level: 9, name: "하이퍼카", requiredExp: 6000 },
    { level: 10, name: "F1 머신", requiredExp: 8000 },
];

// 이미지 파일 의존성 제거: Placeholder URL을 사용하여 즉시 테스트 가능하게 구성
export const VEHICLE_ASSETS: Record<number, string> = {
    1: "https://via.placeholder.com/240x160?text=Lv1",
    2: "https://via.placeholder.com/240x160?text=Lv2",
    3: "https://via.placeholder.com/240x160?text=Lv3",
    4: "https://via.placeholder.com/240x160?text=Lv4",
    5: "https://via.placeholder.com/240x160?text=Lv5",
    6: "https://via.placeholder.com/240x160?text=Lv6",
    7: "https://via.placeholder.com/240x160?text=Lv7",
    8: "https://via.placeholder.com/240x160?text=Lv8",
    9: "https://via.placeholder.com/240x160?text=Lv9",
    10: "https://via.placeholder.com/240x160?text=MAX",
};