import React from 'react';
import { View } from 'react-native';

// 🔥 파일 경로(`@components/...`, `@hooks/...`)는 프로젝트 세팅에 맞게 확인해주세요!
import CrewSettingsForm from '@components/ui/crew/CrewSettingForm';
import { useCrewSettings } from '@hooks/crew/useCrewSetting';

export default function CrewSettingsScreen() {

    const settingsLogic = useCrewSettings();

    return (
        <View style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <CrewSettingsForm {...settingsLogic} />
        </View>
    );
}
