import { useState } from 'react';
import Splash from './Splash';
import LoginPage from './auth/LoginPage';
import RegisterPage from './auth/RegisterPage';
import { saveSession, GUEST_EMAIL, type AuthUser } from '../lib/authSession';

type AuthScreen = 'welcome' | 'login' | 'register';

interface AuthGateProps {
  onAuthenticated: (user: AuthUser) => void;
}

export default function AuthGate({ onAuthenticated }: AuthGateProps) {
  const [screen, setScreen] = useState<AuthScreen>('welcome');

  const finish = (user: AuthUser) => {
    saveSession(user);
    onAuthenticated(user);
  };

  const startGuest = () => {
    finish({ email: GUEST_EMAIL, displayName: '訪客' });
  };

  if (screen === 'login') {
    return (
      <LoginPage
        onBack={() => setScreen('welcome')}
        onSuccess={finish}
        onGoRegister={() => setScreen('register')}
      />
    );
  }

  if (screen === 'register') {
    return (
      <RegisterPage
        onBack={() => setScreen('welcome')}
        onSuccess={finish}
        onGoLogin={() => setScreen('login')}
      />
    );
  }

  return (
    <Splash
      onStart={startGuest}
      onLoginClick={() => setScreen('login')}
      onRegisterClick={() => setScreen('register')}
    />
  );
}
