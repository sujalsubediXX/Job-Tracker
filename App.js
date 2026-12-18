import React from 'react';
import { useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { JobsProvider } from './src/store/JobsContext';
import ErrorBoundary from './src/components/ErrorBoundary';
import JobListScreen from './src/screens/JobListScreen';
import JobFormScreen from './src/screens/JobFormScreen';
import { getTheme } from './src/theme';

const Stack = createNativeStackNavigator();

export default function App() {
  const scheme = useColorScheme();
  const theme = getTheme(scheme);
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: theme.bg,
      card: theme.surface,
      text: theme.text,
      border: theme.border,
      primary: theme.primary,
    },
  };

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <JobsProvider>
          <NavigationContainer theme={navTheme}>
            <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
            <Stack.Navigator>
              <Stack.Screen
                name="JobList"
                component={JobListScreen}
                options={{ title: 'My Applications' }}
              />
              <Stack.Screen
                name="JobForm"
                component={JobFormScreen}
                options={({ route }) => ({
                  title: route.params?.jobId ? 'Edit Job' : 'Add Job',
                  presentation: 'modal',
                })}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </JobsProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
