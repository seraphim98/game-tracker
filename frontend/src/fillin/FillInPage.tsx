import { WithPlaythroughs } from '../playthroughs/WithPlaythroughs';
import { FillInList } from './FillInList';

export function FillInPage() {
  return (
    <WithPlaythroughs emptyMessage="Add some games first.">
      {(playthroughs) => <FillInList playthroughs={playthroughs} />}
    </WithPlaythroughs>
  );
}
