import React, { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSpring,
    withTiming,
} from 'react-native-reanimated';
import { useColors } from '@/context/ThemeContext';
import GlassView from '@components/common/GlassView';
import PixelIcon from '@components/pixel/PixelIcon';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export interface OnboardingSlideProps {
    SvgImage: React.FC<{ width: number; height: number }>;
    title: string;
    description: string;
    highlightWord: string;
    isActive: boolean;
}

export default function OnboardingSlide({
    SvgImage,
    title,
    description,
    highlightWord,
    isActive,
}: OnboardingSlideProps) {
    const colors = useColors();

    const translateY = useSharedValue(48);
    const opacity = useSharedValue(0);
    const scale = useSharedValue(0.88);

    useEffect(() => {
        if (isActive) {
            translateY.value = 48;
            opacity.value = 0;
            scale.value = 0.88;
            opacity.value = withDelay(80, withTiming(1, { duration: 380 }));
            translateY.value = withDelay(80, withSpring(0, { damping: 18, stiffness: 100 }));
            scale.value = withDelay(80, withSpring(1, { damping: 16, stiffness: 95 }));
        }
    }, [isActive]);

    const animatedStyle = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [
            { translateY: translateY.value },
            { scale: scale.value },
        ],
    }));

    const renderTitle = () => {
        const idx = title.indexOf(highlightWord);
        if (idx === -1) {
            return (
                <Text style={[styles.title, { color: colors.text100 }]}>{title}</Text>
            );
        }
        const before = title.slice(0, idx);
        const after = title.slice(idx + highlightWord.length);
        return (
            <Text style={[styles.title, { color: colors.text100 }]}>
                {before}
                <Text style={{ color: colors.primary }}>{highlightWord}</Text>
                {after}
            </Text>
        );
    };

    return (
        <View style={[styles.container, { width: SCREEN_WIDTH }]}>
            <Animated.View style={[styles.content, animatedStyle]}>
                <GlassView intensity={20} style={styles.artCard}>
                    <View style={styles.artRow}>
                        <PixelIcon name="car" size={140} tint="#FF3048" />
                        <PixelIcon name="flag" size={52} tint="#191511" />
                    </View>
                    <View style={styles.segRow}>
                        {Array.from({ length: 10 }).map((_, i) => (
                            <View
                                key={i}
                                style={[styles.seg, { backgroundColor: i < 6 ? '#FF3048' : 'rgba(112, 96, 82, 0.2)' }]}
                            />
                        ))}
                    </View>
                </GlassView>

                <Text style={styles.eyebrow}>CHECKINCLUB</Text>
                {renderTitle()}
                <Text style={[styles.description, { color: colors.text300 }]}>
                    {description}
                </Text>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 36,
    },
    content: {
        alignItems: 'center',
        width: '100%',
    },
    artCard: {
        borderRadius: 30,
        paddingVertical: 34,
        paddingHorizontal: 30,
        marginBottom: 30,
        alignItems: 'center',
        gap: 22,
        alignSelf: 'stretch',
        backgroundColor: 'rgba(255, 254, 250, 0.13)',
        borderWidth: 1.5,
        borderColor: 'rgba(255, 255, 255, 0.82)',
        shadowColor: '#6E5F45',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.16,
        shadowRadius: 40,
        elevation: 4,
    },
    artRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 16 },
    segRow: { flexDirection: 'row', gap: 3, alignSelf: 'stretch' },
    seg: { flex: 1, height: 9 },
    eyebrow: {
        fontSize: 12,
        fontFamily: 'Mona',
        color: '#FF3048',
        letterSpacing: 1.2,
        marginBottom: 14,
    },
    title: {
        fontSize: 24,
        fontFamily: 'Mona',
        textAlign: 'center',
        marginBottom: 14,
        lineHeight: 31,
    },
    description: {
        fontSize: 12,
        fontFamily: 'Mona',
        textAlign: 'center',
        lineHeight: 18,
    },
});
