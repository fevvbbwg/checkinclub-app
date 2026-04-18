import { NativeTabs } from 'expo-router/unstable-native-tabs';
import React from 'react';
import { useColorScheme } from 'react-native';

// Colors 대신 ColorsLight와 ColorsDark를 가져옵니다.
import { ColorsLight, ColorsDark } from '@/constants/theme';

export default function AppTabs() {
    const scheme = useColorScheme();

    // 테마 모드에 따라 알맞은 색상 객체를 선택합니다.
    const colors = scheme === 'dark' ? ColorsDark : ColorsLight;

    return (
        <NativeTabs
            backgroundColor={colors.bg100} // theme.ts에 정의된 bg100 사용
            indicatorColor={colors.primary} // theme.ts에 정의된 primary 사용
            labelStyle={{ selected: { color: colors.text100 } }}>

            <NativeTabs.Trigger name="index">
                <NativeTabs.Trigger.Label>홈</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
                    src={require('@/assets/images/tabIcons/home.png')}
                    renderingMode="template"
                />
            </NativeTabs.Trigger>

            <NativeTabs.Trigger name="explore">
                <NativeTabs.Trigger.Label>둘러보기</NativeTabs.Trigger.Label>
                <NativeTabs.Trigger.Icon
                    src={require('@/assets/images/tabIcons/explore.png')}
                    renderingMode="template"
                />
            </NativeTabs.Trigger>
        </NativeTabs>
    );
}