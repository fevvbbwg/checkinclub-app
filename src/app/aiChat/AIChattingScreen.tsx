import {Text, View} from "react-native";
import MainBottomNav from "@components/common/MainButtonNav";
import React from "react";
import AIChattingContainer from "@components/ui/aichat/AIChattingContainer";
import PageBackdrop from "@components/pixel/PageBackdrop";


const AIChattingScreen = () => {
    return (
        <View style={{ flex: 1 }}>
            <PageBackdrop scene="ai" />
            <AIChattingContainer />
            <MainBottomNav currentTab="ai" />
        </View>
    )
}

export default AIChattingScreen;
