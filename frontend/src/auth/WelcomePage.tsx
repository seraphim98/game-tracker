import { Alert, Button, Center, Stack, Text } from '@mantine/core';
import { ErrorResponse } from 'oidc-client-ts';
import { type ErrorContext, useAuth } from 'react-oidc-context';

import { Brand } from '../layout/Brand';

export function WelcomePage() {
  const auth = useAuth();

  return (
    <Center mih="100vh" p="md">
      <Stack align="center" maw={420}>
        <Brand />
        <Text c="dimmed">A record of the games you've played.</Text>
        {auth.error && !isJustLoggedOut(auth.error) && (
          <Alert color="red" title="Login didn't work">
            {auth.error.message}
          </Alert>
        )}
        <Button size="md" onClick={() => void auth.signinRedirect()}>
          Log in
        </Button>
      </Stack>
    </Center>
  );
}

function isJustLoggedOut(error: ErrorContext): boolean {
  return error.innerError instanceof ErrorResponse && error.innerError.error === 'login_required';
}
