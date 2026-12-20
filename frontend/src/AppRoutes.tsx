import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { AppLayout } from './layout/AppLayout';
import { PlaythroughsPage } from './playthroughs/PlaythroughsPage';
import { StatsPage } from './stats/StatsPage';

export function AppRoutes() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<PlaythroughsPage />} />
          <Route path="/stats" element={<StatsPage />} />
          {/* Also removes the one-time code from the address after logging in at /callback. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}
