import {Text, View} from "react-native";
import MainBottomNav from "@components/common/MainButtonNav";
import React from "react";


const DashboardScreen = () => {
    return (
        <View style={{ flex: 1 }}>

            <Text>대시보드 화면 </Text>
            <Text> 통계 그래프 이런거  </Text>
            <MainBottomNav currentTab="dashboard"/>
        </View>
    )
}

export default DashboardScreen;