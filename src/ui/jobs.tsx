import type { ComponentType } from 'preact';
import type { JobId } from '../content/repairs.ts';
import { Blow, Tighten, Tune } from './jobs/first.tsx';
import type { Job } from './jobs/job.ts';
import { Pull } from './jobs/pull.tsx';
import { Restring } from './jobs/restring.tsx';
import { Squeak } from './jobs/squeak.tsx';
import { Rub } from './jobs/rub.tsx';

export const JOBS: Partial<Record<JobId, ComponentType<Job>>> = { tune: Tune, tighten: Tighten, blow: Blow, squeak: Squeak, pull: Pull, rub: Rub, restring: Restring };
