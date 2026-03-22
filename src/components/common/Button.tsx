// import React from 'react';
// import {
//     TouchableOpacity,
//     Text,
//     StyleSheet,
//     ActivityIndicator,
//     ViewStyle,
//     TextStyle, ButtonProps
// } from "react-native";
//
// interface ButtonProp {
//     label: string;
//     onPress: () => void;
//     variant?: 'primary' | 'secondary' | 'ghost';
//     size?: 'small' | 'medium' | 'large';
//     disabled?:boolean;
//     loading?:boolean;
//     style?:viewStyle;
// }
//
// export const Button: React.FC<ButtonProps> = ({
//     label,
//     onPress,
//     variant='primary',
//     size = 'medium',
//     disabled = false,
//     loading = false,
//     style
// }) => {
//     const isDisabled = disabled || loading;
//
//     const containerStyles = [
//         styles.container,
//         styles[`container_${variant}`],
//         styles[`size_${size}`],
//         isDisabled && styles.disabled,
//         style,
//     ];
//     const textStyles = [
//         styles.text,
//         styles[`text_${size}`],
//     ];
//
//     return (
//         <TouchableOpacity
//             style={containerStyles}
//             onPress={onPress}
//             disabled={isDisabled}
//             activeOpacity={0.7}
//         >
//             {loading ? (
//                 <ActivityIndicator
//                     color={variant === 'ghost' ? theme.colors.primary : theme.colors.white}
//                 />
//             ) : (
//                 <Text style={textStyles}>{label}</Text>
//             )}
//         </TouchableOpacity>
//     );
// };
//
// const styles = StyleSheet.create({
//     container: {
//         borderRadius: theme.borderRadius.md,
//         justifyContent: 'center',
//         alignItems: 'center',
//     },
//     container_primary: {
//         backgroundColor: theme.colors.primary,
//     },
//     container_secondary: {
//         backgroundColor: theme.colors.secondary,
//     },
//     container_ghost: {
//         backgroundColor: 'transparent',
//         borderWidth: 1,
//         borderColor: theme.colors.primary,
//     },
//     size_small: {
//         paddingHorizontal: theme.spacing.md,
//         paddingVertical: theme.spacing.sm,
//     },
//     size_medium: {
//         paddingHorizontal: theme.spacing.lg,
//         paddingVertical: theme.spacing.md,
//     },
//     size_large: {
//         paddingHorizontal: theme.spacing.xl,
//         paddingVertical: theme.spacing.lg,
//         minHeight: 56,
//     },
//     disabled: {
//         opacity: 0.6,
//     },
//     text: {
//         fontWeight: '600',
//         color: theme.colors.white,
//     },
//     text_small: {
//         fontSize: 12,
//     },
//     text_medium: {
//         fontSize: 14,
//     },
//     text_large: {
//         fontSize: 16,
//     },
// });
//
//
//
