import React from 'react';
import { useProfile } from '@hooks/profile/useProfile';
import ProfileForm from '@components/ui/profile/ProfileForm';

export default function ProfileScreen() {
    const profileLogic = useProfile();

    return (
        <ProfileForm {...profileLogic} />
    );
}
