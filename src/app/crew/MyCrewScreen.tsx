import React from 'react';
import { View } from 'react-native';


import MyCrewForm from '@components/ui/crew/MyCrewForm';
import { useMyCrew } from '@hooks/crew/useMyCrew';
import MainBottomNav from '@components/common/MainButtonNav';

export default function MyCrewScreen() {
    const crewLogic = useMyCrew();

    return (
        <View style={{ flex: 1 }}>
            <MyCrewForm {...crewLogic} />
            <MainBottomNav currentTab="crew" />
        </View>
    );
}
