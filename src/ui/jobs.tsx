import type { ComponentType } from 'preact';
import type { JobId } from '../content/repairs.ts';
import { Blow, Tighten, Tune } from './jobs/first.tsx';
import type { Job } from './jobs/job.ts';
import { Pull } from './jobs/pull.tsx';
import { Restring } from './jobs/restring.tsx';
import { Rub } from './jobs/rub.tsx';
import { Squeak } from './jobs/squeak.tsx';
import { Turn } from './jobs/turn.tsx';

export const JOBS: Record<JobId, ComponentType<Job>> = { tune: Tune, tighten: Tighten, blow: Blow, squeak: Squeak, pull: Pull, turn: Turn, rub: Rub, restring: Restring };
