import React from 'react';
import { StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import GlassView from '@components/common/GlassView';
import { R, V3, V3Glass, V3Shadow } from '@/constants/v3';

interface CardProps extends ViewProps {
    /** 카드 안에 들어가는 보조 블록 — 유리 없이, 그림자 없이 */
    inset?: boolean;
    /** 빨간 테두리 강조 (선택된 옵션 등) */
    selected?: boolean;
    /** 유리를 끄고 불투명 흰 카드로 (사진 · 이미지 위에 얹을 때) */
    solid?: boolean;
    padding?: number;
    style?: ViewStyle | ViewStyle[];
    children?: React.ReactNode;
}

/**
 * v3 의 기본 서피스 — 아이스 블루 바탕 위에 얹히는 얇은 흰 유리.
 * 블러 + 상단 스페큘러 엣지는 GlassView 가 그린다 (안드로이드는 반투명 단색 폴백).
 */
export default function Card({ inset, selected, solid, padding = 16, style, children, ...rest }: CardProps) {
    const flat = StyleSheet.flatten([styles.base, { padding }, style]) as ViewStyle;

    if (inset || selected || solid) {
        return (
            <View
                style={[
                    styles.base,
                    { padding },
                    inset && styles.inset,
                    solid && styles.solid,
                    selected && styles.selected,
                    style as ViewStyle,
                ]}
                {...rest}
            >
                {children}
            </View>
        );
    }

    return (
        <GlassView intensity={V3Glass.card.intensity} style={flat} {...rest}>
            {children}
        </GlassView>
    );
}

const styles = StyleSheet.create({
    base: {
        backgroundColor: V3Glass.card.fill,
        borderRadius: R.card,
        borderWidth: 1,
        borderColor: V3Glass.card.border,
        ...V3Shadow.card,
    },
    solid: { backgroundColor: V3.card },
    inset: {
        backgroundColor: V3.cardAlt,
        borderColor: V3.line,
        shadowOpacity: 0,
        elevation: 0,
    },
    selected: {
        backgroundColor: V3.redSoft,
        borderWidth: 1.5,
        borderColor: V3.red,
    },
});
