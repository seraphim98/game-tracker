import { Center, Loader } from '@mantine/core';
import { type ReactNode, useEffect, useState } from 'react';
import { useAuth } from 'react-oidc-context';

import { WelcomePage } from './WelcomePage';

/** Shows its children only to someone logged in, after first trying to resume their existing session. */
export function LoginGate({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const [triedToResume, setTriedToResume] = useState(false);
  const shouldResume = !auth.isLoading && !auth.isAuthenticated && !triedToResume;

  useEffect(() => {
    if (shouldResume) {
      setTriedToResume(true);
      void auth.signinSilent();
    }
  }, [auth, shouldResume]);

  useEffect(() => {
    if (auth.isAuthenticated) {
      window.history.replaceState({}, '', '/');
    }
  }, [auth.isAuthenticated]);

  if (auth.isAuthenticated) {
    return children;
  }

  if (auth.isLoading || shouldResume) {
    return (
      <Center mih="100vh">
        <Loader aria-label="Loading" />
      </Center>
    );
  }

  return <WelcomePage />;
}
