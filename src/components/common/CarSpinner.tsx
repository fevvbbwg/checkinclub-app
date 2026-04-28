import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import HappyCar from '../../../assets/characters/01_happy_car.svg';

interface CarSpinnerProps {
    size?: 'small' | 'large';
    label?: string;
    labelColor?: string;
}


export default function CarSpinner({ size = 'large', label, labelColor = '#9CA3AF' }: CarSpinnerProps) {
    if (size === 'small') {
        return (
            <View style={styles.smallWrap}>
                <HappyCar width={28} height={24} />
            </View>
        );
    }

    return (
        <View style={styles.largeWrap}>
            <HappyCar width={88} height={76} />
            {label ? (
                <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    smallWrap: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    largeWrap: {
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        paddingVertical: 24,
    },
    label: {
        fontSize: 13,
        fontFamily: '이서윤체',
        textAlign: 'center',
    },
});
