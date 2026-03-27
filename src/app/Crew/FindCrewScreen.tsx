import React from 'react';
import { useFindCrew } from '@hooks/crew/useFindCrew';
import FindCrewForm from '@components/ui/crew/FindCrewForm';

export default function FindCrewScreen() {
    const crewLogic = useFindCrew();

    return (
        <FindCrewForm {...crewLogic} />
    );
}
