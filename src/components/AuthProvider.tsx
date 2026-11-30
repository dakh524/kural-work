'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ClerkProvider, useUser, useClerk } from '@clerk/nextjs';
import { isClerkConfigured } from '@/lib/auth/clerkConfig';

export type UserRole = 'worker' | 'contractor' | 'guest';

export interface AuthContextType {
  role: UserRole;
  setRole: (role: UserRole) => void;
  userId: string;
  workerId: string;
  contractorId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  isClerkActive: boolean;
  isSignedIn: boolean;
  isDemoMode: boolean;
  isLoading: boolean;
  switchDemoRole: (role: 'worker' | 'contractor', customName?: string) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  role: 'guest',
  setRole: () => {},
  userId: '',
  workerId: '',
  contractorId: '',
  userName: '',
  userEmail: '',
  userPhone: '',
  isClerkActive: false,
  isSignedIn: false,
  isDemoMode: false,
  isLoading: true,
  switchDemoRole: () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

function ClerkAuthConsumer({ children }: { children: React.ReactNode }) {
  const { user, isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();
  const [role, setRoleState] = useState<UserRole>('guest');
  const [userId, setUserId] = useState('');
  const [workerId, setWorkerId] = useState('');
  const [contractorId, setContractorId] = useState('');
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoaded) return;

    if (isSignedIn && user) {
      setIsDemoMode(false);
      const name = user.fullName || user.firstName || 'User';
      const email = user.primaryEmailAddress?.emailAddress || '';
      const phone = user.primaryPhoneNumber?.phoneNumber || '';

      setUserId(user.id);
      setUserName(name);
      setUserEmail(email);
      setUserPhone(phone);

      // Check profile in backend
      fetch(`/api/auth/profile?clerk_id=${user.id}`)
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.exists && data.user) {
            const userRole = data.user.role as UserRole;
            setRoleState(userRole);
            setUserName(data.user.name || name);
            const profId = data.profile?.id || data.user.id || user.id;
            if (userRole === 'worker') setWorkerId(profId);
            if (userRole === 'contractor') setContractorId(profId);

            try {
              localStorage.setItem('kural_auth_role', userRole);
              localStorage.setItem('kural_user_name', data.user.name || name);
              localStorage.setItem('kural_clerk_id', user.id);
              if (userRole === 'worker') localStorage.setItem('kural_worker_id', profId);
              if (userRole === 'contractor') localStorage.setItem('kural_contractor_id', profId);
              localStorage.removeItem('kural_is_demo');
            } catch (e) {}
          } else {
            // User authenticated but not onboarded yet
            try {
              const savedRole = localStorage.getItem('kural_auth_role') as UserRole | null;
              if (savedRole === 'worker' || savedRole === 'contractor') {
                setRoleState(savedRole);
                if (savedRole === 'worker') setWorkerId(user.id);
                if (savedRole === 'contractor') setContractorId(user.id);
              }
            } catch (e) {}
          }
        })
        .catch((e) => {
          console.error('Profile fetch error:', e);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      // Not signed in with Clerk
      try {
        const savedClerkId = localStorage.getItem('kural_clerk_id');
        const savedWorkerId = localStorage.getItem('kural_worker_id');
        const savedContractorId = localStorage.getItem('kural_contractor_id');
        const savedUserName = localStorage.getItem('kural_user_name');
        const isExplicitDemo =
          localStorage.getItem('kural_is_demo') === 'true' &&
          !savedClerkId &&
          !savedWorkerId &&
          !savedContractorId &&
          (!savedUserName || savedUserName === 'Ravi Kumar' || savedUserName.includes('Sharma Construction'));
        const savedRole = localStorage.getItem('kural_auth_role') as UserRole | null;

        if (savedClerkId || savedWorkerId || savedContractorId || (savedUserName && savedUserName !== 'Ravi Kumar' && !savedUserName.includes('Sharma Construction'))) {
          // Persistent real user profile in storage
          setIsDemoMode(false);
          setRoleState(savedRole || 'worker');
          setUserId(savedClerkId || savedWorkerId || savedContractorId || '');
          if (savedWorkerId) setWorkerId(savedWorkerId);
          if (savedContractorId) setContractorId(savedContractorId);
          if (savedUserName) setUserName(savedUserName);
        } else if (isExplicitDemo && (savedRole === 'worker' || savedRole === 'contractor')) {
          // Explicit guest demo only
          setIsDemoMode(true);
          setRoleState(savedRole);
          if (savedRole === 'worker') {
            setUserId('usr_ravi_001');
            setWorkerId('wkr_ravi_001');
            setUserName('Ravi Kumar');
            setUserPhone('+91 98765 43210');
          } else {
            setUserId('usr_contractor_001');
            setContractorId('cnt_sharma_001');
            setUserName('Sharma Construction (Rajesh Sharma)');
            setUserPhone('+91 98111 22334');
          }
        } else {
          setIsDemoMode(false);
          setRoleState('guest');
          setUserId('');
          setWorkerId('');
          setContractorId('');
          setUserName('');
        }
      } catch (e) {
        setRoleState('guest');
      }
      setIsLoading(false);
    }
  }, [isLoaded, isSignedIn, user]);

  const switchDemoRole = (newRole: 'worker' | 'contractor', customName?: string) => {
    setIsDemoMode(true);
    setRoleState(newRole);
    try {
      localStorage.setItem('kural_is_demo', 'true');
      localStorage.setItem('kural_auth_role', newRole);
    } catch (e) {}
    if (newRole === 'worker') {
      setUserId('usr_ravi_001');
      setWorkerId('wkr_ravi_001');
      setUserName(customName || 'Ravi Kumar');
      setUserPhone('+91 98765 43210');
    } else {
      setUserId('usr_contractor_001');
      setContractorId('cnt_sharma_001');
      setUserName(customName || 'Sharma Construction (Rajesh Sharma)');
      setUserPhone('+91 98111 22334');
    }
  };

  const logout = async () => {
    try {
      localStorage.removeItem('kural_auth_role');
      localStorage.removeItem('kural_user_name');
      localStorage.removeItem('kural_clerk_id');
      localStorage.removeItem('kural_worker_id');
      localStorage.removeItem('kural_contractor_id');
      localStorage.removeItem('kural_is_demo');
    } catch (e) {}
    setRoleState('guest');
    setUserId('');
    setWorkerId('');
    setContractorId('');
    setUserName('');
    setIsDemoMode(false);
    if (isSignedIn && signOut) {
      await signOut();
    }
  };

  const contextValue: AuthContextType = {
    role,
    setRole: (r) => {
      setRoleState(r);
      try {
        localStorage.setItem('kural_auth_role', r);
      } catch (e) {}
    },
    userId,
    workerId,
    contractorId,
    userName,
    userEmail,
    userPhone,
    isClerkActive: true,
    isSignedIn: Boolean(isSignedIn),
    isDemoMode,
    isLoading,
    switchDemoRole,
    logout,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [hasClerkKey] = useState(() => isClerkConfigured());

  const appearance = {
    variables: {
      colorPrimary: '#05603A',
      colorBackground: '#FFFFFF',
      colorText: '#0F2942',
      borderRadius: '0.75rem',
      fontFamily: 'inherit',
    },
    elements: {
      card: 'shadow-2xl border border-gray-200 rounded-3xl',
      headerTitle: 'font-black text-xl text-[#0F2942]',
      headerSubtitle: 'text-xs text-gray-500',
      formButtonPrimary: 'bg-[#05603A] hover:bg-[#077849] text-white font-bold text-xs shadow-md',
      footerActionLink: 'text-[#05603A] font-bold hover:underline',
    },
  };

  if (hasClerkKey) {
    return (
      <ClerkProvider
        publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
        signInUrl="/sign-in"
        signUpUrl="/sign-up"
        signInFallbackRedirectUrl="/onboarding"
        signUpFallbackRedirectUrl="/onboarding"
        appearance={appearance}
      >
        <ClerkAuthConsumer>
          {children}
        </ClerkAuthConsumer>
      </ClerkProvider>
    );
  }

  // Fallback if no Clerk key configured
  return (
    <AuthContext.Provider
      value={{
        role: 'guest',
        setRole: () => {},
        userId: '',
        workerId: '',
        contractorId: '',
        userName: '',
        userEmail: '',
        userPhone: '',
        isClerkActive: false,
        isSignedIn: false,
        isDemoMode: false,
        isLoading: false,
        switchDemoRole: () => {},
        logout: async () => {},
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
