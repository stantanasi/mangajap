import { auth } from '@/firebaseConfig';
import { User } from '@/models';
import { persistor, resetStore, useAppDispatch } from '@/redux/store';
import { connect } from '@stantanasi/jsonapi-client';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';

interface IAuthContext {
  isReady: boolean;
  isAuthenticated: boolean;
  user: {
    id: string;
    isAdmin: boolean;
  } | null;
  register: (pseudo: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const AuthContext = createContext<IAuthContext | undefined>(undefined);

export default function AuthProvider({ children }: PropsWithChildren) {
  const dispatch = useAppDispatch();
  const [isReady, setIsReady] = useState(false);
  const [user, setUser] = useState<IAuthContext['user']>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      const tokenResult = await currentUser?.getIdTokenResult();

      connect({
        baseURL: 'https://api-za7rwcomoa-uc.a.run.app',
        headers: {
          ...(tokenResult ? { Authorization: `Bearer ${tokenResult.token}` } : {}),
        },
        params: {
          language: 'fr-FR',
        },
      });

      setUser(currentUser && tokenResult ? {
        id: currentUser.uid,
        isAdmin: tokenResult.claims['isAdmin'] as boolean,
      } : null);

      setIsReady(true);
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isReady: isReady,
        isAuthenticated: !!user,
        user: user,

        register: async (pseudo, email, password) => {
          const user = new User({
            pseudo: pseudo,
            email: email,
            password: password,
          });
          await user.save();

          await signInWithEmailAndPassword(auth, email, password);

          User.redux.sync(dispatch, user);
        },

        login: async (email, password) => {
          await signInWithEmailAndPassword(auth, email, password);
        },

        logout: async () => {
          await signOut(auth);
          dispatch(resetStore());
          await persistor.purge();
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};


export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuthContext must be inside a AuthProvider');
  return context;
};
