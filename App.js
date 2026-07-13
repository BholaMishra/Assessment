import React from 'react';
import { View, StyleSheet } from 'react-native'
import AppNavigator from './src/navigation/AppNavigator';

function App() {
  return (
    <>
      <View style={styles.root}>
        <AppNavigator />
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F5F6FA',
  },
});

export default App;