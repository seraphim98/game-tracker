import {
  IconAlien,
  IconCat,
  IconCrown,
  IconDeviceGamepad2,
  IconDice5,
  IconDog,
  IconGhost2,
  IconMushroom,
  IconRobot,
  IconRocket,
  IconSkull,
  IconSword,
} from '@tabler/icons-react';

/** Names are saved in the database, so renaming one resets it for anyone using it. */
export const pictures = [
  { name: 'ghost', Icon: IconGhost2, color: 'violet' },
  { name: 'cat', Icon: IconCat, color: 'orange' },
  { name: 'dog', Icon: IconDog, color: 'yellow.8' },
  { name: 'robot', Icon: IconRobot, color: 'cyan' },
  { name: 'alien', Icon: IconAlien, color: 'green' },
  { name: 'mushroom', Icon: IconMushroom, color: 'red' },
  { name: 'sword', Icon: IconSword, color: 'blue' },
  { name: 'crown', Icon: IconCrown, color: 'yellow.6' },
  { name: 'skull', Icon: IconSkull, color: 'gray.6' },
  { name: 'rocket', Icon: IconRocket, color: 'indigo' },
  { name: 'dice', Icon: IconDice5, color: 'pink' },
  { name: 'gamepad', Icon: IconDeviceGamepad2, color: 'grape' },
];
