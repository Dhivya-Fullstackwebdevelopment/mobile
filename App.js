import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { AssistantProvider, useAssistant } from './src/context/AssistantContext';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import ExploreScreen from './src/screens/ExploreScreen';
import ReviewOrderScreen from './src/screens/ReviewOrderScreen';
import ActivityScreen from './src/screens/ActivityScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { colors } from './src/theme';

const Tab = createBottomTabNavigator();
const ICONS = { Home: 'home', Explore: 'restaurant', Orders: 'receipt', Activity: 'pulse', Profile: 'person' };

function Tabs() {
  const { proposal } = useAssistant();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accentDark,
        tabBarInactiveTintColor: '#84758d',
        tabBarStyle: { backgroundColor: '#fffafd', borderTopColor: colors.line, height: 64, paddingBottom: 8, paddingTop: 6 },
        tabBarIcon: ({ color, size }) => <Ionicons name={ICONS[route.name]} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Orders" component={ReviewOrderScreen} options={{ tabBarBadge: proposal ? '' : undefined, tabBarBadgeStyle: { backgroundColor: colors.pink, minWidth: 10, height: 10 } }} />
      <Tab.Screen name="Activity" component={ActivityScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, booting } = useAuth();
  if (booting) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bgTop }}><ActivityIndicator color={colors.accent} size="large" /></View>;
  if (!user) return <LoginScreen />;
  return (
    <AssistantProvider>
      <NavigationContainer><Tabs /></NavigationContainer>
    </AssistantProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider><Root /></AuthProvider>
    </SafeAreaProvider>
  );
}
