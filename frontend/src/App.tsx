import { MantineProvider } from '@mantine/core';
import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { AuthProvider } from 'react-oidc-context';

import { ApiClient } from './api/ApiClient';
import { ApiContext } from './api/ApiContext';
import { createQueryClient } from './api/createQueryClient';
import { LoginGate } from './auth/LoginGate';
import type { LoginManager } from './auth/LoginManager';
import { AppLayout } from './layout/AppLayout';
import { PlaythroughsPage } from './playthroughs/PlaythroughsPage';
import { theme } from './theme';

export function App({ loginManager }: { loginManager: LoginManager }) {
  const [queryClient] = useState(createQueryClient);
  const [api] = useState(() => new ApiClient(() => loginManager.getAccessToken()));

  return (
    <MantineProvider theme={theme} defaultColorScheme="auto">
      <AuthProvider userManager={loginManager}>
        <QueryClientProvider client={queryClient}>
          <ApiContext value={api}>
            <LoginGate>
              <AppLayout>
                <PlaythroughsPage />
              </AppLayout>
            </LoginGate>
          </ApiContext>
        </QueryClientProvider>
      </AuthProvider>
    </MantineProvider>
  );
}
