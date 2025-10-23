import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button } from 'react-native';
import { useAuthStore } from '../../store/useAuthStore';
import { useNavigation } from '@react-navigation/native';

export default function RegisterScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const signUpEmail = useAuthStore(s => s.signUpEmail);
  const signInWithProvider = useAuthStore(s => s.signInWithProvider);
  const isLoading = useAuthStore(s => s.isLoading);
  const user = useAuthStore(s => s.user);
  const navigation = useNavigation<any>();

  useEffect(() => {
    if (user) navigation.replace('Onboarding');
  }, [user]);

  const onRegister = async () => {
    const err = await signUpEmail(email.trim(), password);
    if (!err) navigation.replace('Onboarding');
  };

  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      <Text style={{ fontSize: 24, fontWeight: '700' }}>Create your account</Text>
      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 }}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 }}
      />
      <Button title={isLoading ? 'Creating...' : 'Create account'} onPress={onRegister} disabled={isLoading} />
      <Button title="Continue with Google" onPress={() => signInWithProvider('google')} />
      <Button title="Continue with Apple" onPress={() => signInWithProvider('apple')} />
      <Button title="I already have an account" onPress={() => navigation.replace('Login')} />
    </View>
  );
} 