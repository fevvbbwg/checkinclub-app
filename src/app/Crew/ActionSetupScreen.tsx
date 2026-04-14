import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function ActionSetupScreen() {
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Action Setup</Text>
                <Text style={styles.description}>Placeholder screen.</Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#11151C',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    title: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 8,
    },
    description: {
        color: '#A0AAB5',
        fontSize: 14,
    },
});
