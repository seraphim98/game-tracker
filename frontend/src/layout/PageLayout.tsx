import type { ReactNode, Ref } from 'react';

import { ProfileMenu } from '../profile/ProfileMenu';
import { Brand } from './Brand';
import classes from './PageLayout.module.css';
import { PageLink } from './PageLink';

interface PageLayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
  mainRef?: Ref<HTMLElement>;
}

export function PageLayout({ sidebar, children, mainRef }: PageLayoutProps) {
  return (
    <div className={classes.page}>
      <aside className={classes.sidebar}>
        <header className={classes.header}>
          <Brand />
          <ProfileMenu />
        </header>
        <nav className={classes.pages}>
          <PageLink label="My games" to="/" />
          <PageLink label="Stats" to="/stats" />
        </nav>
        {sidebar}
      </aside>
      <main ref={mainRef} className={classes.main}>
        {children}
      </main>
    </div>
  );
}
