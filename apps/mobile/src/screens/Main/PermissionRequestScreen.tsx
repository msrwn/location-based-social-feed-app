import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { theme } from '../../theme';
import { permissionService } from '../../services/permissionService';

interface PermissionRequestScreenProps {
  onPermissionStatusChange: () => void;
}

export const PermissionRequestScreen: React.FC<PermissionRequestScreenProps> = ({
  onPermissionStatusChange,
}) => {
  const handleRequest = async () => {
    await permissionService.requestLocationPermission();
    onPermissionStatusChange();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={theme.typography.h1}>Location Access</Text>
        <Text style={styles.description}>
          This app needs access to your location to show you social posts from people nearby.
        </Text>
        <TouchableOpacity style={styles.button} onPress={handleRequest}>
          <Text style={styles.buttonText}>Enable Location</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  description: {
    ...theme.typography.body,
    textAlign: 'center',
    marginVertical: theme.spacing.xl,
    color: theme.colors.text.secondary,
  },
  button: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
    borderRadius: 8,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: theme.colors.onPrimary,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
