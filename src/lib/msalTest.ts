// Test Microsoft SSO Implementation
import authService from './authService';

export const testMicrosoftSSO = async (): Promise<boolean> => {
  console.log('=== Microsoft SSO Test ===');
  
  try {
    // Test 1: Initialize MSAL
    await authService.initialize();
    console.log('✓ MSAL initialized successfully');
    
    // Test 2: Check current user
    const currentUser = authService.getCurrentUser();
    console.log('Current user:', currentUser ? 'Logged in' : 'Not logged in');
    
    // Test 3: Configuration check
    const clientId = import.meta.env.VITE_AZURE_CLIENT_ID;
    console.log('Client ID configured:', clientId ? '✓' : '✗');
    
    console.log('=== Test Complete ===');
    return true;
  } catch (error) {
    console.error('✗ Test failed:', error);
    return false;
  }
};

// Run test on import
testMicrosoftSSO();