import React from 'react';
import { useMain } from '@hooks/main/useMain';
import MainForm from '@components/ui/main/MainForm';
import {View} from "react-native";
import MainBottomNav from "@components/common/MainButtonNav";

export default function MainScreen() {
    const mainLogic = useMain();

    return (
        <View style={{ flex: 1 }}>
            <MainForm {...mainLogic} />
            <MainBottomNav currentTab="home" />
        </View>
    );
}
