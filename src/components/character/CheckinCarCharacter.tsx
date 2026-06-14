// import React from "react";
// import { View } from "react-native";
//
// import HappyCar from "../../../assets/characters/01_happy_car.svg";
// import AngryCar from "../../../assets/characters/02_angry_car.svg";
// import SadCar from "../../../assets/characters/03_sad_car.svg";
// import InstructCar from "../../../assets/characters/04_instruct_car.svg";
// import OverjoyedCar from "../../../assets/characters/05_overjoyed_car.svg";
// import AnnoyedCar from "../../../assets/characters/06_annoyed_car.svg";
//
// import type { CheckinCarCharacterProps } from "./characterTypes";
//
// const characterMap = {
//     happy: HappyCar,
//     angry: AngryCar,
//     sad: SadCar,
//     instruct: InstructCar,
//     overjoyed: OverjoyedCar,
//     annoyed: AnnoyedCar,
// };
//
// export default function CheckinCarCharacter({
//                                                 emotion = "happy",
//                                                 width = 160,
//                                                 height = 160,
//                                             }: CheckinCarCharacterProps) {
//     const CharacterSvg = characterMap[emotion];
//
//     return (
//         <View
//             style={{
//                 width,
//                 height,
//                 alignItems: "center",
//                 justifyContent: "center",
//             }}
//         >
//             <CharacterSvg width={width} height={height} />
//         </View>
//     );
// }
import React from "react";
import { View, Text } from "react-native";

// [Level 1] 기본 에셋
import HappyCar from "../../../assets/characters/01_happy_car.svg";
import AngryCar from "../../../assets/characters/02_angry_car.svg";
import SadCar from "../../../assets/characters/03_sad_car.svg";
import InstructCar from "../../../assets/characters/04_instruct_car.svg";
import OverjoyedCar from "../../../assets/characters/05_overjoyed_car.svg";
import AnnoyedCar from "../../../assets/characters/06_annoyed_car.svg";

import type { CheckinCarCharacterProps } from "./characterTypes";

// 감정별 맵 (기본 1레벨용)
const level1EmotionMap = {
    happy: HappyCar,
    angry: AngryCar,
    sad: SadCar,
    instruct: InstructCar,
    overjoyed: OverjoyedCar,
    annoyed: AnnoyedCar,
};

// 🚀 10단계 진화 시스템을 위한 에셋 매핑 객체
// 나중에 Lv.2, Lv.3 등 에셋이 준비되면 여기에 추가하세요!
const carAssets: { [key: number]: any } = {
    1: level1EmotionMap,
    // 2: level2EmotionMap, ...
};

export default function CheckinCarCharacter({
                                                emotion = "happy",
                                                level = 1,
                                                width = 160,
                                                height = 160,
                                            }: CheckinCarCharacterProps) {

    // 레벨에 맞는 에셋 세트 가져오기 (없으면 1레벨 기본값)
    const emotionMap = carAssets[level] || carAssets[1];
    const CharacterSvg = emotionMap[emotion] || emotionMap.happy;

    // 🚀 작은 아이콘(AI 코치 등)으로 쓰일 때는 뱃지를 그리지 않음
    const showBadge = width > 100;

    return (
        <View style={{
            width: width,
            height: showBadge ? height + 30 : height, // 뱃지가 있을 때만 공간 확보
            alignItems: "center",
            justifyContent: "center",
        }}>
            {/* 자동차 본체 */}
            <CharacterSvg width={width} height={height} />

            {/* 🚀 뱃지: 레벨별 자동 표시 */}
            {showBadge && (
                <View style={{
                    marginTop: -15,
                    backgroundColor: '#FF3B30',
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: '#FFFFFF',
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.2,
                    shadowRadius: 2,
                    elevation: 3,
                    zIndex: 100,
                }}>
                    <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '900' }}>
                        Lv.{level} 변신 완료!
                    </Text>
                </View>
            )}
        </View>
    );
}