import React, {useState} from 'react';
import {View, TextInput, TouchableOpacity, StyleSheet, Text, ScrollView, StatusBar} from 'react-native';
import api from '../api/client';
import {AuthContext} from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';

export default function SignupScreen({navigation}){
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('receiver');
  const {login} = React.useContext(AuthContext);
  const { theme, isDark } = useTheme();
  const placeholderColor = isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.45)';

  const signup = async () => {
    try {
      await api.post('/users/', {username, password, role});
      alert('Account created, you can now login');
      navigation.goBack();
    } catch (err){
      console.error('Signup error:', err.response?.data || err.message);
      const errorMsg = err.response?.data 
        ? JSON.stringify(err.response.data) 
        : err.message || 'Signup failed';
      alert('Signup failed: ' + errorMsg);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.formContainer, { backgroundColor: theme.cardBackground }]}>
          <Text style={[styles.logo, { color: theme.primary }]}>♻️ Create Account</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Join our sustainability community
          </Text>

          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: theme.text }]}>Username</Text>
            <TextInput 
              style={[styles.input, { backgroundColor: theme.cardBackground, color: theme.text, borderColor: theme.border }]} 
              placeholder="Choose a username" 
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
              placeholder="Min 8 characters" 
              placeholderTextColor={placeholderColor}
              secureTextEntry 
              value={password} 
              onChangeText={setPassword}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: theme.text }]}>I want to</Text>
            <View style={styles.roleContainer}>
              <TouchableOpacity 
                style={[
                  styles.roleButton, 
                  { 
                    backgroundColor: role === 'receiver' ? theme.primary : theme.cardBackground,
                    borderColor: theme.border 
                  }
                ]}
                onPress={() => setRole('receiver')}
              >
                <Text style={[
                  styles.roleButtonText,
                  { color: role === 'receiver' ? '#FFFFFF' : theme.text }
                ]}>
                  🎁 Receive Items
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[
                  styles.roleButton, 
                  { 
                    backgroundColor: role === 'donor' ? theme.primary : theme.cardBackground,
                    borderColor: theme.border 
                  }
                ]}
                onPress={() => setRole('donor')}
              >
                <Text style={[
                  styles.roleButtonText,
                  { color: role === 'donor' ? '#FFFFFF' : theme.text }
                ]}>
                  📦 Donate Items
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.signupButton, { backgroundColor: theme.primary }]} 
            onPress={signup}
          >
            <Text style={styles.signupButtonText}>Create Account</Text>
          </TouchableOpacity>

          <View style={styles.loginContainer}>
            <Text style={[styles.loginText, { color: theme.textSecondary }]}>
              Already have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={[styles.loginLink, { color: theme.primary }]}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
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
    fontSize: 32,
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
  roleContainer: {
    flexDirection: 'row',
  },
  roleButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  roleButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  signupButton: {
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
  signupButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  loginText: {
    fontSize: 14,
  },
  loginLink: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});
