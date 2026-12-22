import * as migration_20261222_153015_initial from './20261222_153015_initial';

export const migrations = [
  {
    up: migration_20261222_153015_initial.up,
    down: migration_20261222_153015_initial.down,
    name: '20261222_153015_initial'
  },
];
