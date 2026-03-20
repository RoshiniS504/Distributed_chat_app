import React from 'react';
import { View, TextInput, StyleSheet, Text, Animated } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

const CustomInput = ({ label, value, error, ...props }) => {
  const [isFocused, setIsFocused] = React.useState(false);
  
  return (
    <View style={styles.container}>
      {label && <Text style={[styles.label, isFocused && styles.labelFocused]}>{label}</Text>}
      <View style={[
        styles.inputContainer,
        isFocused && styles.inputFocused,
        error && styles.inputError
      ]}>
        <TextInput
          style={styles.input}
          placeholderTextColor={COLORS.textSecondary}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          value={value}
          {...props}
        />
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.m,
    width: '100%',
  },
  label: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
    marginLeft: SPACING.xs,
    fontWeight: '500',
  },
  labelFocused: {
    color: COLORS.primary,
  },
  inputContainer: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.m,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 54,
    justifyContent: 'center',
    paddingHorizontal: SPACING.m,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0,
    shadowRadius: 4,
    elevation: 0,
  },
  inputFocused: {
    borderColor: COLORS.primary,
    shadowOpacity: 0.1,
    elevation: 3,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  input: {
    fontSize: 16,
    color: COLORS.text,
    width: '100%',
  },
  errorText: {
    color: COLORS.error,
    fontSize: 12,
    marginTop: SPACING.xs,
    marginLeft: SPACING.xs,
  },
});

export default CustomInput;
