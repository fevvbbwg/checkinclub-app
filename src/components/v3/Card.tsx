import React from 'react';
import { StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { R, V3, V3Shadow } from '@/constants/v3';

interface CardProps extends ViewProps {
    /** 카드 안에 들어가는 보조 블록 — 회색 톤, 그림자 없음 */
    inset?: boolean;
    /** 빨간 테두리 강조 (선택된 옵션 등) */
    selected?: boolean;
    padding?: number;
    style?: ViewStyle | ViewStyle[];
    children?: React.ReactNode;
}

/** v3 의 기본 서피스. 유리가 아니라 불투명 흰 카드다 — 유리는 네비 · 말풍선 · 모달에만 쓴다. */
export default function Card({ inset, selected, padding = 16, style, children, ...rest }: CardProps) {
    return (
        <View
            style={[
                styles.base,
                { padding },
                inset && styles.inset,
                selected && styles.selected,
                style as ViewStyle,
            ]}
            {...rest}
        >
            {children}
        </View>
    );
}

const styles = StyleSheet.create({
    base: {
        backgroundColor: V3.card,
        borderRadius: R.card,
        ...V3Shadow.card,
    },
    inset: {
        backgroundColor: V3.cardAlt,
        borderWidth: 1,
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
