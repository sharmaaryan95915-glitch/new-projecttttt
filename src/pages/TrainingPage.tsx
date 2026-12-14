import { useState } from 'react';
import { TRAINING_LESSONS } from '../config/portal';
import { usePortal } from '../context/PortalContext';
import { formatDateTime } from '../lib/format';
import { hrefFor } from '../lib/router';
import { AccessCodeGate } from '../components/AccessCodeGate';
import { LessonVideo } from '../components/LessonVideo';
import { LockedState } from '../components/LockedState';
import { NoApplication } from '../components/NoApplication';
import { PageBody, PageHeader } from '../components/layout/PageHeader';
import { Button, LinkButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Icon } from '../components/ui/Icon';
import { Notice } from '../components/ui/Notice';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Pill, StatusBadge } from '../components/ui/StatusBadge';

export default function TrainingPage() {
  const { activeApplication: app, access, unlockTraining, setLesson } = usePortal();
  const [pending, setPending] = useState<string | null>(null);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const toggleLesson = async (id: string, completed: boolean) => {
    setPending(id);
    setLessonError(null);
    const r = await setLesson(id, completed);
    setPending(null);
    if (!r.ok) setLessonError(r.error);
  };

  let body;
  if (!app) body = <NoApplication stage="Training" />;
  else if (!access.interviewApproved)
    body = (
      <LockedState
        title="Training unlocks after interview approval"
        description={
          <>
            <p>Your current status is:</p>
            <p className="mt-3"><StatusBadge status={app.status} /></p>
            <p className="mt-3">Only candidates whose interview has been approved by the hiring team can access training.</p>
          </>
        }
        actions={<LinkButton href={hrefFor('application')} variant="secondary">View My Application</LinkButton>}
      />
    );
  else if (!access.trainingUnlocked)
    body = (
      <AccessCodeGate
        title="Enter Training Code"
        description="Your interview has been approved. Enter the training access code provided by the Pay&Serve hiring team to unlock your training."
        fieldLabel="Training access code"
        buttonLabel="Unlock Training"
        onSubmit={unlockTraining}
        candidateName={app.fullName}
      />
    );
  else {
    const done = new Set(app.training.completedLessons);
    body = (
      <div className="space-y-6">
        <Card className="overflow-hidden">
          <div className="grid gap-6 p-6 md:grid-cols-[1.3fr_1fr] md:items-center md:p-8">
            <div>
              <p className="text-sm text-navy-500">Welcome to your training,</p>
              <p className="mt-1 font-display font-wide text-2xl font-extrabold uppercase leading-tight text-navy-900 sm:text-3xl">{app.fullName}</p>
              <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand-sky px-3 py-1 text-sm font-medium text-navy-800">
                <Icon name="briefcase" size={15} className="text-brand-blue" /> {app.department}
              </p>
            </div>
            <div className="rounded-2xl border border-navy-100 p-5">
              <ProgressBar value={access.trainingPercent} label="Training progress" />
              <p className="mt-3 text-sm text-navy-500">
                {access.completedLessons} of {access.totalLessons} lessons completed
              </p>
            </div>
          </div>
          <div className={`flex flex-col gap-3 border-t px-6 py-4 sm:flex-row sm:items-center sm:justify-between md:px-8 ${access.trainingComplete ? 'border-emerald-100 bg-emerald-50' : 'border-navy-100 bg-navy-50/50'}`}>
            <p className="flex items-center gap-2 text-sm font-medium text-navy-800">
              {access.trainingComplete ? (
                <>
                  <Icon name="check" className="text-emerald-600" strokeWidth={2.5} /> Training completed {app.training.completedAt && `on ${formatDateTime(app.training.completedAt)}`}
                </>
              ) : (
                <>
                  <Icon name="clock" className="text-amber-600" /> Training in progress — complete all lessons to unlock Documents.
                </>
              )}
            </p>
            {access.trainingComplete && <LinkButton href={hrefFor('documents')} size="sm" iconRight="arrowRight">Continue to Documents</LinkButton>}
          </div>
        </Card>

        {lessonError && <Notice tone="error">{lessonError}</Notice>}
        <div className="flex items-end justify-between">
          <h2 className="font-display font-wide text-xl font-extrabold uppercase text-navy-900">Video lessons</h2>
          <p className="text-sm text-navy-400">{TRAINING_LESSONS.length} lessons</p>
        </div>

        {TRAINING_LESSONS.length === 0 ? (
          <Notice tone="neutral" title="No lessons configured">Training lessons will appear here once they are added.</Notice>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {TRAINING_LESSONS.map((lesson, i) => {
              const isDone = done.has(lesson.id);
              return (
                <Card key={lesson.id} className={`flex flex-col p-4 ${isDone ? 'border-emerald-200' : ''}`}>
                  <LessonVideo lesson={lesson} />
                  <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-display font-wide text-xs font-black text-brand-blue">MODULE 0{i + 1}</span>
                      <Pill tone={isDone ? 'done' : 'pending'}>{isDone ? 'Completed' : 'Pending'}</Pill>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-navy-900">{lesson.title}</h3>
                    <p className="mt-1 flex-1 text-sm text-navy-500">{lesson.description}</p>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <span className="flex items-center gap-1.5 text-xs text-navy-400"><Icon name="clock" size={14} /> {lesson.duration}</span>
                      <Button size="sm" variant={isDone ? 'secondary' : 'primary'} icon={isDone ? 'refresh' : 'check'} onClick={() => toggleLesson(lesson.id, !isDone)}
                        disabled={pending === lesson.id} aria-pressed={isDone}>
                        {isDone ? 'Mark as Incomplete' : 'Mark as Completed'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Training"
        title="Training portal"
        description="Complete every training lesson for your department. Your progress is saved automatically to your account."
      />
      <PageBody>{body}</PageBody>
    </>
  );
}
