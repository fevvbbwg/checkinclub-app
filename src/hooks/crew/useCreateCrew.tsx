import { useState } from 'react';
import { router } from 'expo-router';
import { Alert } from 'react-native';

export const useCreateCrew = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [category, setCategory] = useState('');
    const [customCategory, setCustomCategory] = useState('');
    const [crewName, setCrewName] = useState('');
    const [duration, setDuration] = useState(30);
    const [isPublic, setIsPublic] = useState(true);

    const handleNextStep = () => {
        if (currentStep === 1) {
            if (!category) {
                Alert.alert('알림', '카테고리를 선택해주세요.');
                return;
            }
            if (category === '직접입력' && !customCategory.trim()) {
                Alert.alert('알림', '카테고리를 직접 입력해주세요.');
                return;
            }
        }

        if (currentStep === 2 && !crewName) {
            Alert.alert('알림', '크루 이름을 입력해주세요.');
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

    const handleCreateCrew = () => {
        const finalCategory = category === '직접입력' ? customCategory : category;

        Alert.alert(
            '생성 완료',
            `'${crewName}' 크루가 생성되었습니다.`,
            [
                {
                    text: '확인',
                    onPress: () => {
                        router.replace({
                            pathname: '/Crew/CreateCrewScreen',
                            params: {
                                id: Math.floor(Math.random() * 10000),
                                title: crewName,
                                desc: `${duration}일 동안 진행되는 [${finalCategory}] 목표 달성 크루입니다.`,
                                isNew: 'true',
                            },
                        });
                    },
                },
            ]
        );
    };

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
        handleCreateCrew,
    };
};
