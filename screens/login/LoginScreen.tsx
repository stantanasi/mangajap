import Button from '@/components/atoms/Button';
import TextInput from '@/components/atoms/TextInput';
import { useAuthContext } from '@/contexts/AuthContext';
import notify from '@/utils/notify';
import { MaterialIcons } from '@react-native-vector-icons/material-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const { login } = useAuthContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogging, setIsLogging] = useState(false);

  const isFormValid =
    email.trim().length > 0 &&
    password.length > 0;

  const handleLogin = () => {
    if (!isFormValid || isLogging) return;

    setIsLogging(true);

    login(email.trim(), password)
      .then(() => {
        if (router.canDismiss()) router.dismissAll();
        router.replace('/');
      })
      .catch((err) => notify.error('auth_login', err))
      .finally(() => setIsLogging(false));
  };

  return (
    <SafeAreaView style={styles.container}>
      <MaterialIcons
        name="arrow-back"
        size={22}
        color="#111827"
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else if (typeof window !== 'undefined' && window.history.length > 1) {
            window.history.back();
          } else {
            router.replace('/');
          }
        }}
        style={{
          alignSelf: 'flex-start',
          backgroundColor: '#fff',
          borderRadius: 999,
          padding: 10,
        }}
      />

      <View style={styles.main}>
        <View style={styles.header}>
          <Image
            source={require('@/assets/icon.png')}
            style={styles.logo}
          />
          <Text style={styles.title}>
            Connexion à MangaJap
          </Text>
          <Text style={styles.subtitle}>
            Connectez-vous pour retrouver votre collection, vos épisodes et vos lectures en cours.
          </Text>
        </View>

        <View style={{ gap: 16 }}>
          <TextInput
            label="Adresse email"
            value={email}
            onChangeText={(text) => setEmail(text)}
            placeholder="nom@exemple.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
          />

          <TextInput
            label="Mot de passe"
            value={password}
            onChangeText={(text) => setPassword(text)}
            placeholder="Votre mot de passe"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="password"
            textContentType="password"
            returnKeyType="done"
            onSubmitEditing={() => handleLogin()}
          />
        </View>

        <Button
          title="Se connecter"
          loading={isLogging}
          disabled={!isFormValid || isLogging}
          onPress={() => handleLogin()}
          style={{
            marginTop: 28,
          }}
        />
      </View>

      <Text style={styles.footer}>
        Toujours pas inscrit ?{' '}

        <Text
          onPress={() => router.replace('/(auth)/register')}
          style={{
            color: '#d40e0e',
            fontWeight: '700',
          }}
        >
          Rejoignez-nous !
        </Text>
      </Text>
    </SafeAreaView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  main: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  header: {
    gap: 8,
    marginBottom: 32,
  },
  logo: {
    borderColor: '#F3F4F6',
    borderRadius: 18,
    borderWidth: 1,
    height: 64,
    marginBottom: 8,
    width: 64,
  },
  title: {
    color: '#111827',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 15,
    lineHeight: 22,
  },
  footer: {
    color: '#6B7280',
    fontSize: 14,
    marginTop: 16,
    textAlign: 'center',
  },
});