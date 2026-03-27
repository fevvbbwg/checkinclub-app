import React from 'react';
import { useMain } from '@hooks/main/useMain';
import MainForm from '@components/ui/main/MainForm';

export default function MainScreen() {
    const mainLogic = useMain();

    return (
        <MainForm {...mainLogic} />
    );
}
