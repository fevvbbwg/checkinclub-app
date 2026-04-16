import React from 'react';
import { useMain } from '@hooks/main/useMain';
import MainView from '@components/ui/main/MainView';
import {View} from "react-native";
import MainBottomNav from "@components/common/MainButtonNav";

export default function MainScreen() {
    const mainLogic = useMain();

    return (
        <View style={{ flex: 1 }}>
            <MainView {...mainLogic} />
            <MainBottomNav currentTab="home" />
        </View>
    );
}
