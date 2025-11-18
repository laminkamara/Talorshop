import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Button, Input } from '../components';
import { colors, spacing, typography, borderRadius } from '../theme';

export const WelcomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Text style={styles.logo}>✂️</Text>
          <Text style={styles.appName}>Tailor Shop</Text>
          <Text style={styles.tagline}>Your Personal Tailoring Solution</Text>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title="Login"
            onPress={() => navigation.navigate('Login')}
            size="large"
            style={styles.button}
          />
          <Button
            title="Sign Up"
            onPress={() => navigation.navigate('Register')}
            variant="outline"
            size="large"
            style={styles.button}
          />
          <TouchableOpacity
            onPress={() => navigation.navigate('Login', { isAdmin: true })}
            style={styles.adminLink}
          >
            <Text style={styles.adminText}>Admin Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  logoContainer: {
    alignItems: 'center',
    marginTop: spacing.xxl * 2,
  },
  logo: {
    fontSize: 80,
    marginBottom: spacing.md,
  },
  appName: {
    ...typography.h1,
    color: colors.white,
    marginBottom: spacing.sm,
  },
  tagline: {
    ...typography.body1,
    color: colors.accentLight,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
  },
  button: {
    marginBottom: spacing.md,
  },
  adminLink: {
    alignSelf: 'center',
    marginTop: spacing.md,
    padding: spacing.sm,
  },
  adminText: {
    ...typography.body2,
    color: colors.accentLight,
    textDecorationLine: 'underline',
  },
});
