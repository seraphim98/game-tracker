import { BrowserRouter, Navigate, Route, Routes } from 'react-router';

import { FillInPage } from './fillin/FillInPage';
import { PlaythroughsPage } from './playthroughs/PlaythroughsPage';
import { StatsPage } from './stats/StatsPage';

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PlaythroughsPage />} />
        <Route path="/stats" element={<StatsPage />} />
        <Route path="/fill-in" element={<FillInPage />} />
        {/* Also removes the one-time code from the address after logging in at /callback. */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
