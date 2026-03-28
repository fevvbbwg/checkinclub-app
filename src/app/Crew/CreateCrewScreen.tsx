import React from 'react';
import { useCreateCrew } from '@hooks/crew/useCreateCrew';
import CreateCrewForm from '@components/ui/crew/CreateCrewForm';

export default function CreateCrewScreen() {
    // 주방장(Hook)에게 로직과 상태를 받아옵니다.
    const createCrewLogic = useCreateCrew();

    return (
        // 껍데기(Form)에 로직을 통째로 넘겨서 화면을 그립니다!
        <CreateCrewForm {...createCrewLogic} />
    );
}
