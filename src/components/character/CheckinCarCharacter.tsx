import React from "react";
import { View } from "react-native";

import HappyCar from "../../../assets/characters/01_happy_car.svg";
import AngryCar from "../../../assets/characters/02_angry_car.svg";
import SadCar from "../../../assets/characters/03_sad_car.svg";
import InstructCar from "../../../assets/characters/04_instruct_car.svg";
import OverjoyedCar from "../../../assets/characters/05_overjoyed_car.svg";
import AnnoyedCar from "../../../assets/characters/06_annoyed_car.svg";

import type { CheckinCarCharacterProps } from "./characterTypes";

const characterMap = {
    happy: HappyCar,
    angry: AngryCar,
    sad: SadCar,
    instruct: InstructCar,
    overjoyed: OverjoyedCar,
    annoyed: AnnoyedCar,
};

export default function CheckinCarCharacter({
                                                emotion = "happy",
                                                width = 160,
                                                height = 160,
                                            }: CheckinCarCharacterProps) {
    const CharacterSvg = characterMap[emotion];

    return (
        <View
            style={{
                width,
                height,
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <CharacterSvg width={width} height={height} />
        </View>
    );
}