import { useState } from 'react';
import { router } from 'expo-router';
import { Alert } from 'react-native';
import crewService from '@services/CrewService';

export const useCreateCrew = () => {
    // 1. 생략되었던 모든 State를 다시 정의합니다.
    const [currentStep, setCurrentStep] = useState(1);
    const [category, setCategory] = useState('');
    const [customCategory, setCustomCategory] = useState('');
    const [crewName, setCrewName] = useState('');
    const [duration, setDuration] = useState(30);
    const [isPublic, setIsPublic] = useState(true);

    // 2. 단계 이동 로직
    const handleNextStep = () => {
        if (currentStep === 1) {
            if (!category) {
                Alert.alert('알림', '카테고리를 선택해주세요!');
                return;
            }
            if (category === '직접입력' && !customCategory.trim()) {
                Alert.alert('알림', '나만의 카테고리를 직접 입력해주세요!');
                return;
            }
        }
        if (currentStep === 2 && !crewName) {
            Alert.alert('알림', '크루 이름을 입력해주세요!');
            return;
        }
        if (currentStep < 3) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handlePrevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        } else {
            router.back();
        }
    };

    // 3. 크루 생성 로직 (백엔드 연동)
    const handleCreateCrew = async () => {
        const finalCategory = category === '직접입력' ? customCategory : category;

        try {
            await crewService.createCrew({
                name: crewName,
                isPublic: isPublic,
                maxMembers: 50,
                crewType: finalCategory,
                description: `${duration}일 챌린지`,
                trackTheme: 'default'
            });

            Alert.alert(
                '생성 완료 🏁',
                `'${crewName}' 경주단이 생성되었습니다!`,
                [
                    {
                        text: '확인',
                        onPress: () => {
                            // 생성 후 리스트 화면으로 이동
                            router.replace('/crew/FindCrewScreen');
                        }
                    }
                ]
            );
        } catch (error) {
            console.error("크루 생성 에러:", error);
            Alert.alert('에러', '크루 생성 중 오류가 발생했습니다.');
        }
    };

    // 4. 에러가 났던 return 구문입니다. 모든 값을 명시해줍니다.
    return {
        currentStep,
        category,
        setCategory,
        customCategory,
        setCustomCategory,
        crewName,
        setCrewName,
        duration,
        setDuration,
        isPublic,
        setIsPublic,
        handleNextStep,
        handlePrevStep,
        handleCreateCrew
    };
};
