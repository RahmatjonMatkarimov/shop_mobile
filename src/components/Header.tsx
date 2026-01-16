import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

interface HeaderProps {
  title: string;
  subtitle?: string;
  rightComponent?: React.ReactNode;
  leftComponent?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({ title, subtitle, rightComponent, leftComponent }) => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      {leftComponent && <View style={styles.left}>{leftComponent}</View>}
      <View style={styles.textContainer}>
        <Text variant="titleLarge" style={styles.title}>{title}</Text>
        {subtitle && <Text variant="bodyMedium" style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {rightComponent && <View style={styles.right}>{rightComponent}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8, // Reduced from 24
    paddingHorizontal: 0, 
    paddingTop: 0, // Reduced from 8
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontWeight: '700', // Slightly lighter weight
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 4,
    opacity: 0.6, // Lighter subtitle
  },
  right: {
    marginLeft: 16,
  },
  left: {
    marginRight: 16,
  },
});

export default Header;
