import React from 'react';
import { useFindCrew } from '@hooks/crew/useFindCrew';
import FindCrewView from '@components/ui/crew/CrewFindView';
import {View} from "react-native";
import MainBottomNav from "@components/common/MainButtonNav";
import PageBackdrop from "@components/pixel/PageBackdrop";


export default function FindCrewScreen() {
    const crewLogic = useFindCrew();

    return (
        <View style={{ flex: 1 }}>
            <PageBackdrop scene="crew" />
            <FindCrewView {...crewLogic} />
            <MainBottomNav currentTab="crew" />
        </View>

    );
}
