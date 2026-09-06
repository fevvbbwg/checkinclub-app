import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';

interface CarSpinnerProps {
    size?: 'small' | 'large';
    label?: string;
    labelColor?: string;
}


export default function CarSpinner({ size = 'large', label, labelColor = '#9CA3AF' }: CarSpinnerProps) {
    if (size === 'small') {
        return (
            <View style={styles.smallWrap}>
                <CheckinCarCharacter emotion="instruct" width={28} height={28} />
            </View>
        );
    }

    return (
        <View style={styles.largeWrap}>
            <CheckinCarCharacter emotion="instruct" width={84} height={84} />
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
        fontFamily: 'Maru',
        textAlign: 'center',
    },
});
