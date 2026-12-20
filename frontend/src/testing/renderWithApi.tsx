import { MantineProvider } from '@mantine/core';
import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';

import type { ApiClient } from '../api/ApiClient';
import { ApiContext } from '../api/ApiContext';
import { createQueryClient } from '../api/createQueryClient';

export function renderWithApi(content: ReactNode, api: ApiClient) {
  return render(
    <MantineProvider env="test">
      <QueryClientProvider client={createQueryClient()}>
        <ApiContext value={api}>{content}</ApiContext>
      </QueryClientProvider>
    </MantineProvider>,
  );
}
