import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

export default function ExploreScreen() {
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>Explore</Text>
                <Text style={styles.description}>Placeholder screen.</Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FBF4FA',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    title: {
        color: '#151A2D',
        fontSize: 24,
        fontWeight: '700',
        marginBottom: 8,
    },
    description: {
        color: '#6F7588',
        fontSize: 14,
    },
});
