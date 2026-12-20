import { Avatar } from '@mantine/core';

import { pictures } from './pictures';

interface ProfilePictureProps {
  picture: string | null;
  /** Shown as initials when there is no picture. */
  personName: string;
  size?: 32 | 'lg';
}

export function ProfilePicture({ picture, personName, size = 32 }: ProfilePictureProps) {
  const chosen = pictures.find(({ name }) => name === picture);

  if (chosen === undefined) {
    return <Avatar name={personName} color="initials" size={size} aria-hidden />;
  }

  return (
    <Avatar variant="filled" color={chosen.color} size={size} aria-hidden>
      <chosen.Icon size="65%" data-picture={chosen.name} />
    </Avatar>
  );
}
