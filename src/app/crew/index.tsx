import React from 'react';
import { View } from 'react-native';


import MyCrewView from '@components/ui/crew/MyCrewView';
import { useMyCrew } from '@hooks/crew/useMyCrew';
import MainBottomNav from '@components/common/MainButtonNav';

export default function MyCrewScreen() {
    const crewLogic = useMyCrew();

    return (
        <View style={{ flex: 1 }}>
            <MyCrewView {...crewLogic} />
            <MainBottomNav currentTab="crew" />
        </View>
    );
}
