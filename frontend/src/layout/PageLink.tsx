import { NavLink } from 'react-router';

import classes from './PageLink.module.css';

interface PageLinkProps {
  label: string;
  to: string;
}

export function PageLink({ label, to }: PageLinkProps) {
  return (
    <NavLink to={to} end className={classes.link}>
      {label}
    </NavLink>
  );
}
