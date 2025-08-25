import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/auth/LoginScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import ManagerDashboard from '../screens/dashboard/ManagerDashboard';
import WorkerDashboard from '../screens/dashboard/WorkerDashboard';
import ViewerDashboard from '../screens/dashboard/ViewerDashboard';
import ReportsScreen from '../screens/ReportsScreen';
import TransactionsScreen from '../screens/TransactionsScreen';

export type RootStackParamList = {
  Auth: undefined;
  AppTabs: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function AppTabs() {
  const { userRole } = useAuth();
  return (
    <Tab.Navigator>
      {userRole === 'manager' && (
        <Tab.Screen name="Manager" component={ManagerDashboard} />
      )}
      {userRole === 'worker' && (
        <Tab.Screen name="Worker" component={WorkerDashboard} />
      )}
      {userRole === 'viewer' && (
        <Tab.Screen name="Viewer" component={ViewerDashboard} />
      )}
      <Tab.Screen name="Reports" component={ReportsScreen} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  const AuthStackNav = createNativeStackNavigator();
  return (
    <AuthStackNav.Navigator>
      <AuthStackNav.Screen name="Login" component={LoginScreen} />
      <AuthStackNav.Screen name="Signup" component={SignupScreen} />
    </AuthStackNav.Navigator>
  );
}

export default function RootNavigator() {
  const { user, initializing } = useAuth();
  if (initializing) return null;
  return (
    <NavigationContainer>
      {user ? <AppTabs /> : <AuthStack />}
    </NavigationContainer>
  );
}

