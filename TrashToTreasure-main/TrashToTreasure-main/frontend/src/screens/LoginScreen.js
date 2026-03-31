import React, {useState} from 'react';
import {View, TextInput, TouchableOpacity, StyleSheet, Text, ImageBackground, StatusBar} from 'react-native';
import api from '../api/client';
import {AuthContext} from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';

export default function LoginScreen({navigation}){
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const {login} = React.useContext(AuthContext);
  const { theme, isDark } = useTheme();
  const placeholderColor = isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.45)';

  const doLogin = async () => {
    try {
      console.log('Attempting login...');
      const res = await api.post('/token/', {username, password});
      console.log('Token received:', res.data);
      await login({access: res.data.access});
      console.log('Login successful, navigating...');
      // Navigation will be handled by App.js based on user role
    } catch (err){
      console.error('Login error:', err.response?.data || err.message);
      const errorMsg = err.response?.data 
        ? JSON.stringify(err.response.data) 
        : err.message || 'Login failed';
      alert('Login failed: ' + errorMsg);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.overlay}>
        <View style={[styles.formContainer, { backgroundColor: theme.cardBackground }] }>
          <Text style={[styles.logo, { color: theme.primary }]}>♻️ TrashToTreasure</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Turn waste into worth
          </Text>
          
          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: theme.text }]}>Username</Text>
            <TextInput 
              style={[styles.input, { backgroundColor: theme.cardBackground, color: theme.text, borderColor: theme.border }]} 
              placeholder="Enter your username" 
              placeholderTextColor={placeholderColor}
              value={username} 
              onChangeText={setUsername}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: theme.text }]}>Password</Text>
            <TextInput 
              style={[styles.input, { backgroundColor: theme.cardBackground, color: theme.text, borderColor: theme.border }]} 
              placeholder="Enter your password" 
              placeholderTextColor={placeholderColor}
              secureTextEntry 
              value={password} 
              onChangeText={setPassword}
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity 
            style={[styles.loginButton, { backgroundColor: theme.primary }]} 
            onPress={doLogin}
          >
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>

          <View style={styles.signupContainer}>
            <Text style={[styles.signupText, { color: theme.textSecondary }]}>
              Don't have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
              <Text style={[styles.signupLink, { color: theme.primary }]}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  formContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logo: {
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
  },
  loginButton: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  signupText: {
    fontSize: 14,
  },
  signupLink: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
