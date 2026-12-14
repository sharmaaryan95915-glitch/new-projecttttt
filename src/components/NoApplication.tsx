import { hrefFor } from '../lib/router';
import { LinkButton } from './ui/Button';
import { LockedState } from './LockedState';

export function NoApplication({ stage }: { stage: string }) {
  return (
    <LockedState
      icon="user"
      title={`${stage} is locked`}
      description="You haven't opened an application on this browser yet. Submit an interview request or look up your existing application with your reference ID."
      actions={
        <>
          <LinkButton href={hrefFor('schedule')} iconRight="arrowRight">Schedule My Interview</LinkButton>
          <LinkButton href={hrefFor('application')} variant="secondary">Track My Application</LinkButton>
        </>
      }
    />
  );
}
