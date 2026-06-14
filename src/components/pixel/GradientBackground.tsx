import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

interface GradientBackgroundProps {
    style?: ViewStyle;
}

export default function GradientBackground({ style }: GradientBackgroundProps) {
    return (
        <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
            <Svg width="100%" height="100%">
                <Defs>
                    <LinearGradient id="ccBg" x1="0" y1="0" x2="0.55" y2="1">
                        <Stop offset="0" stopColor="#FFF5F8" />
                        <Stop offset="0.34" stopColor="#FCE8F3" />
                        <Stop offset="0.66" stopColor="#F1E9FF" />
                        <Stop offset="1" stopColor="#E9EDFF" />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#ccBg)" />
            </Svg>
        </View>
    );
}
