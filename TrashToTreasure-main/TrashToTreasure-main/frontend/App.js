import 'react-native-gesture-handler';
import React, {useContext} from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import ReceiverTabs from './src/screens/receiver/ReceiverTabs';
import DonorTabs from './src/screens/donor/DonorTabs';
import { AuthProvider, AuthContext } from './src/auth/AuthContext';
import { ThemeProvider } from './src/theme/ThemeContext';

const Stack = createNativeStackNavigator();

function InnerApp(){
  const {user} = useContext(AuthContext);
  
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: true }}>
        {user ? (
          // User is logged in
          <>
            {user.role === 'donor' ? (
              <Stack.Screen 
                name="DonorHome" 
                component={DonorTabs} 
                options={{ headerShown: false }} 
              />
            ) : (
              <Stack.Screen 
                name="ReceiverHome" 
                component={ReceiverTabs} 
                options={{ headerShown: false }} 
              />
            )}
          </>
        ) : (
          // User is not logged in
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Login' }} />
            <Stack.Screen name="Signup" component={SignupScreen} options={{ title: 'Sign Up' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default function App(){
  return (
    <ThemeProvider>
      <AuthProvider>
        <InnerApp />
      </AuthProvider>
    </ThemeProvider>
  )
}
