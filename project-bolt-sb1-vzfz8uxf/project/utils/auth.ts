import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

// Mock Google OAuth configuration for demo purposes
// In production, you would use your actual Google OAuth client ID
const discovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://www.googleapis.com/oauth2/v4/token',
};

export const useGoogleAuth = () => {
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: 'your-google-client-id', // Replace with actual client ID
      scopes: ['openid', 'profile', 'email'],
      redirectUri: AuthSession.makeRedirectUri({
        scheme: 'myapp',
        path: '/auth',
      }),
      responseType: AuthSession.ResponseType.Code,
      additionalParameters: {},
      extraParams: {},
    },
    discovery
  );

  const signInWithGoogle = async () => {
    // For demo purposes, we'll simulate a successful login
    // In production, you would handle the actual OAuth flow
    const mockUser = {
      id: '1',
      name: 'John Doe',
      email: 'john.doe@example.com',
      picture: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&dpr=2',
    };
    
    return mockUser;
  };

  return { signInWithGoogle, request, response };
};