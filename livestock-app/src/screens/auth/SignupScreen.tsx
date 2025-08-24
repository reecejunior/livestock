import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import { useAuth, UserRole } from '../../context/AuthContext';

export default function SignupScreen() {
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('viewer');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    try {
      setLoading(true);
      setError(null);
      await signUp(email.trim(), password, role);
    } catch (e: any) {
      setError(e?.message ?? 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sign Up</Text>
      {error && <Text style={styles.error}>{error}</Text>}
      <TextInput placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} style={styles.input} />
      <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />

      <Text style={styles.label}>Role</Text>
      <View style={styles.rolesRow}>
        {(['manager','worker','viewer'] as UserRole[]).map(r => (
          <Text key={r} style={[styles.role, r===role && styles.roleSelected]} onPress={() => setRole(r)}>{r}</Text>
        ))}
      </View>

      <Button title={loading ? 'Creating...' : 'Create account'} onPress={onSubmit} disabled={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: 12, justifyContent: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  error: { color: 'red' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, padding: 12 },
  label: { marginTop: 4, fontWeight: '600' },
  rolesRow: { flexDirection: 'row', gap: 12 },
  role: { borderWidth: 1, borderColor: '#aaa', borderRadius: 16, paddingVertical: 8, paddingHorizontal: 12, textTransform: 'capitalize' },
  roleSelected: { backgroundColor: '#007bff22', borderColor: '#007bff' },
});

