import React from 'react';
import { useProfile } from '@hooks/profile/useProfile';
import ProfileForm from '@components/ui/profile/ProfileForm';
import {View} from "react-native";
import MainBottomNav from "@components/common/MainButtonNav";

export default function ProfileScreen() {
    const profileLogic = useProfile();

    return (
        <View style={{ flex: 1 }}>
            <ProfileForm {...profileLogic} />
            <MainBottomNav currentTab="profile" />
        </View>

    );
}
