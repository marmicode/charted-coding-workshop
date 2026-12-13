import { type Config, type Exercise } from './core.ts';

const exercises: Exercise[] = [
  {
    id: '101-review-fatigue',
    name: '101 - Review Fatigue',
  },
  {
    id: '201-skill-unfolding',
    name: '201 - Skill Unfolding',
  },
  {
    id: '301-charted-design',
    name: '301 - Charted Design',
  },
  {
    id: '302-charted-implementation',
    name: '302 - Charted Implementation',
  },
  {
    id: '303-skill-authoring',
    name: '303 - Skill Authoring',
  },
  {
    id: '401-harness-hooks',
    name: '401 - Harness Hooks',
  },
  {
    id: '402-boundary-enforcement',
    name: '402 - Boundary Enforcement',
  },
  {
    id: '501-guarded-bugfix',
    name: '501 - Guarded Bugfix',
  },
  {
    id: '502-visual-proof',
    name: '502 - Visual Proof',
  },
  {
    id: '601-compound-engineering',
    name: '601 - Compound Engineering',
  },
];

export const config: Config = {
  base: 'main',
  exercises,
};
