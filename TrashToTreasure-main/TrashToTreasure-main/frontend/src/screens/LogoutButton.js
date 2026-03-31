import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { AuthContext } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';

export default function LogoutButton() {
  const { logout } = React.useContext(AuthContext);
  const { theme } = useTheme();
  
  return (
    <TouchableOpacity 
      style={styles.button}
      onPress={logout}
      activeOpacity={0.7}
    >
      <Text style={[styles.buttonText, { color: theme.error }]}>🚪 Logout</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    // Completely disable ALL shadows
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
    // Completely disable ALL borders
    borderWidth: 0,
    borderColor: 'transparent',
    // Ensure no overflow effects
    overflow: 'visible',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
    // Ensure text has no shadow
    textShadowColor: 'transparent',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 0,
  },
});
