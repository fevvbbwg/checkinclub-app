// import React, { useEffect } from 'react';
// import { StyleSheet, Text, View } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import Animated, {
//     useSharedValue,
//     useAnimatedStyle,
//     withRepeat,
//     withSequence,
//     withTiming,
//     withSpring,
//     Easing,
// } from 'react-native-reanimated';
// import { useTheme } from '@/context/ThemeContext';
// import { createStyles } from '@/constants/styles';
// import { Radius, Spacing } from '@/constants/theme';
// import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
// import type { CheckinCarEmotion } from '@/components/character/characterTypes';
//
// interface GreetingSectionProps {
//     nickname?: string;
//     dailyInspiration?: {
//         quote: string;
//         author: string;
//         aiAdvice: string;
//     };
//     characterEmotion?: CheckinCarEmotion;
// }
//
// function FloatingHeroCharacter({ emotion }: { emotion: CheckinCarEmotion }) {
//     const floatY = useSharedValue(0);
//     const scale  = useSharedValue(0.82);
//
//     useEffect(() => {
//         scale.value = withSpring(1, { damping: 7, stiffness: 140 }, () => {
//             floatY.value = withRepeat(
//                 withSequence(
//                     withTiming(-8, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
//                     withTiming(0,  { duration: 1200, easing: Easing.inOut(Easing.sin) })
//                 ),
//                 -1,
//                 true
//             );
//         });
//     }, []);
//
//     const animStyle = useAnimatedStyle(() => ({
//         transform: [{ translateY: floatY.value }, { scale: scale.value }],
//     }));
//
//     return (
//         <Animated.View style={animStyle}>
//             <CheckinCarCharacter emotion={emotion} width={120} height={120} />
//         </Animated.View>
//     );
// }
//
// export default function GreetingSection({ nickname, dailyInspiration, characterEmotion = 'happy' }: GreetingSectionProps) {
//     const { theme } = useTheme();
//     const S = createStyles(theme.colors);
//     const C = theme.colors;
//
//     return (
//         <View style={styles.section}>
//             <View style={styles.heroRow}>
//                 <View style={styles.greetingText}>
//                     <Text style={[styles.greetingTitle, { color: C.text100 }]}>
//                         반가워요,{'\n'}
//                         <Text style={{ color: C.primary }}>
//                             {nickname ?? '레이서'}
//                         </Text>
//                         님
//                     </Text>
//                     <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.sm }]}>
//                         오늘 목표별 체크인을 완료하고{'\n'}레이스를 전진시켜봐요.
//                     </Text>
//                 </View>
//
//                 <FloatingHeroCharacter emotion={characterEmotion} />
//             </View>
//
//             {dailyInspiration && (
//                 <View style={[
//                     styles.inspirationCard,
//                     { backgroundColor: C.bg300, borderColor: C.border100 },
//                     theme.shadows.card,
//                     { marginTop: Spacing.xl }
//                 ]}>
//                     <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
//                         <Ionicons name="sparkles" size={18} color={C.primary} />
//                         <Text style={[S.h5, { marginLeft: Spacing.sm, color: C.text100 }]}>오늘의 조언</Text>
//                     </View>
//
//                     <View style={styles.quoteBox}>
//                         <Text style={[styles.quoteText, { color: C.text100 }]}>
//                             "{dailyInspiration.quote}"
//                         </Text>
//                         <Text style={[styles.authorText, { color: C.text400 }]}>
//                             - {dailyInspiration.author}
//                         </Text>
//                     </View>
//
//                     <View style={[styles.aiAdviceBox, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
//                         <View style={S.rowCenter}>
//                             <CheckinCarCharacter emotion="happy" width={20} height={20} />
//                             <Text style={[S.caption, { color: C.text200, fontWeight: '400', marginLeft: Spacing.xs }]}>
//                                 AI 코치
//                             </Text>
//                         </View>
//                         <Text style={[S.bodyS, { color: C.text200, marginTop: Spacing.xs, lineHeight: 18 }]}>
//                             {dailyInspiration.aiAdvice}
//                         </Text>
//                     </View>
//                 </View>
//             )}
//         </View>
//     );
// }
//
// const styles = StyleSheet.create({
//     section: {
//         marginBottom: Spacing.xxxl,
//     },
//     heroRow: {
//         flexDirection: 'row',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//     },
//     greetingText: {
//         flex: 1,
//         paddingRight: Spacing.sm,
//     },
//     greetingTitle: {
//         fontSize: 24,
//         fontWeight: '400',
//         lineHeight: 32,
//     },
//     inspirationCard: {
//         padding: Spacing.lg,
//         borderRadius: Radius.lg,
//         borderWidth: 1.5,
//     },
//     quoteBox: {
//         marginBottom: Spacing.md,
//     },
//     quoteText: {
//         fontSize: 12,
//         fontWeight: '400',
//         fontStyle: 'italic',
//         lineHeight: 18,
//         textAlign: 'center',
//     },
//     authorText: {
//         fontSize: 12,
//         textAlign: 'right',
//         marginTop: Spacing.xs,
//     },
//     aiAdviceBox: {
//         padding: Spacing.md,
//         borderRadius: Radius.md,
//         borderWidth: 1.5,
//         marginTop: Spacing.sm,
//     },
//     aiMiniBadge: {
//         width: 18,
//         height: 18,
//         borderRadius: 8,
//         justifyContent: 'center',
//         alignItems: 'center',
//     },
// });
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withSequence,
    withTiming,
    withSpring,
    Easing,
} from 'react-native-reanimated';
import { useTheme } from '@/context/ThemeContext';
import { createStyles } from '@/constants/styles';
import { Radius, Spacing } from '@/constants/theme';
import CheckinCarCharacter from '@/components/character/CheckinCarCharacter';
import type { CheckinCarEmotion } from '@/components/character/characterTypes';

interface GreetingSectionProps {
    nickname?: string;
    vehicleLevel?: number;
    vehicleName?: string; // 🚀 차량 이름 속성 추가
    dailyInspiration?: {
        quote: string;
        author: string;
        aiAdvice: string;
    };
    characterEmotion?: CheckinCarEmotion;
}

function FloatingHeroCharacter({ emotion, level }: { emotion: CheckinCarEmotion, level: number }) {
    const floatY = useSharedValue(0);
    const scale  = useSharedValue(0.82);

    useEffect(() => {
        scale.value = withSpring(1, { damping: 7, stiffness: 140 }, () => {
            floatY.value = withRepeat(
                withSequence(
                    withTiming(-8, { duration: 1200, easing: Easing.inOut(Easing.sin) }),
                    withTiming(0,  { duration: 1200, easing: Easing.inOut(Easing.sin) })
                ),
                -1,
                true
            );
        });
    }, []);

    const animStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: floatY.value }, { scale: scale.value }],
    }));

    return (
        <Animated.View style={animStyle}>
            <CheckinCarCharacter emotion={emotion} level={level} width={120} height={120} />
        </Animated.View>
    );
}

export default function GreetingSection({
                                            nickname,
                                            vehicleLevel = 1,
                                            vehicleName = "낡은 장난감 카트", // 🚀 기본값 설정
                                            dailyInspiration,
                                            characterEmotion = 'happy'
                                        }: GreetingSectionProps) {
    const { theme } = useTheme();
    const S = createStyles(theme.colors);
    const C = theme.colors;

    return (
        <View style={styles.section}>
            <View style={styles.heroRow}>
                <View style={styles.greetingText}>
                    <Text style={[styles.greetingTitle, { color: C.text100 }]}>
                        반가워요,{'\n'}
                        <Text style={{ color: C.primary }}>
                            {nickname ?? '레이서'}
                        </Text>
                        님
                    </Text>
                    <Text style={[S.bodyS, { color: C.text400, marginTop: Spacing.sm }]}>
                        오늘 목표별 체크인을 완료하고{'\n'}레이스를 전진시켜봐요.
                    </Text>
                </View>

                <FloatingHeroCharacter emotion={characterEmotion} level={vehicleLevel} />
            </View>

            {dailyInspiration && (
                <View style={[
                    styles.inspirationCard,
                    { backgroundColor: C.bg300, borderColor: C.border100 },
                    theme.shadows.card,
                    { marginTop: Spacing.xl }
                ]}>
                    <View style={[S.rowCenter, { marginBottom: Spacing.md }]}>
                        <Ionicons name="sparkles" size={18} color={C.primary} />
                        <Text style={[S.h5, { marginLeft: Spacing.sm, color: C.text100 }]}>오늘의 조언</Text>
                    </View>

                    <View style={styles.quoteBox}>
                        <Text style={[styles.quoteText, { color: C.text100 }]}>
                            "{dailyInspiration.quote}"
                        </Text>
                        <Text style={[styles.authorText, { color: C.text400 }]}>
                            - {dailyInspiration.author}
                        </Text>
                    </View>

                    <View style={[styles.aiAdviceBox, { backgroundColor: C.bg400, borderColor: C.border100 }]}>
                        <View style={S.rowCenter}>
                            <CheckinCarCharacter emotion="happy" level={vehicleLevel} width={20} height={20} />
                            <Text style={[S.caption, { color: C.text200, fontWeight: '400', marginLeft: Spacing.xs }]}>
                                AI 코치
                            </Text>
                        </View>
                        <Text style={[S.bodyS, { color: C.text200, marginTop: Spacing.xs, lineHeight: 18 }]}>
                            {dailyInspiration.aiAdvice}
                        </Text>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    section: { marginBottom: Spacing.xxxl },
    heroRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    greetingText: { flex: 1, paddingRight: Spacing.sm },
    greetingTitle: { fontSize: 24, fontWeight: '400', lineHeight: 32 },
    inspirationCard: { padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1.5 },
    quoteBox: { marginBottom: Spacing.md },
    quoteText: { fontSize: 12, fontWeight: '400', fontStyle: 'italic', lineHeight: 18, textAlign: 'center' },
    authorText: { fontSize: 12, textAlign: 'right', marginTop: Spacing.xs },
    aiAdviceBox: { padding: Spacing.md, borderRadius: Radius.md, borderWidth: 1.5, marginTop: Spacing.sm },
    aiMiniBadge: { width: 18, height: 18, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
});