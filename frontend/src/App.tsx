import { MantineProvider } from '@mantine/core';
import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { AuthProvider } from 'react-oidc-context';

import { ApiClient } from './api/ApiClient';
import { ApiContext } from './api/ApiContext';
import { createQueryClient } from './api/createQueryClient';
import { AppRoutes } from './AppRoutes';
import { LoginGate } from './auth/LoginGate';
import type { LoginManager } from './auth/LoginManager';
import { cssVariables, theme } from './theme';

export function App({ loginManager }: { loginManager: LoginManager }) {
  const [queryClient] = useState(createQueryClient);
  const [api] = useState(() => new ApiClient(() => loginManager.getAccessToken()));

  return (
    <MantineProvider theme={theme} cssVariablesResolver={cssVariables} forceColorScheme="light">
      <AuthProvider userManager={loginManager}>
        <QueryClientProvider client={queryClient}>
          <ApiContext value={api}>
            <LoginGate>
              <AppRoutes />
            </LoginGate>
          </ApiContext>
        </QueryClientProvider>
      </AuthProvider>
    </MantineProvider>
  );
}
