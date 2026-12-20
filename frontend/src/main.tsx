import '@mantine/core/styles.css';
import '@mantine/charts/styles.css';
import '@fontsource-variable/archivo/wdth.css';
import './global.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';
import { LoginManager } from './auth/LoginManager';

const loginManager = new LoginManager();
const isSilentLoginFrame = window.self !== window.top;

if (isSilentLoginFrame) {
  void loginManager.signinSilentCallback();
} else {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App loginManager={loginManager} />
    </StrictMode>,
  );
}
