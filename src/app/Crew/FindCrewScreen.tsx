import React from 'react';
import { useFindCrew } from '@hooks/crew/useFindCrew';
import FindCrewForm from '@components/ui/crew/FindCrewForm';
import {View} from "react-native";
import MainBottomNav from "@components/common/MainButtonNav";


export default function FindCrewScreen() {
    const crewLogic = useFindCrew();

    return (
        <View style={{ flex: 1 }}>
            <FindCrewForm {...crewLogic} />
            <MainBottomNav currentTab="crew" />
        </View>

    );
}
