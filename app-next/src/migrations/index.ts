import * as migration_20261222_153015_initial from './20261222_153015_initial';
import * as migration_20261222_162755_azure_media_object_key from './20261222_162755_azure_media_object_key';

export const migrations = [
  {
    up: migration_20261222_153015_initial.up,
    down: migration_20261222_153015_initial.down,
    name: '20261222_153015_initial',
  },
  {
    up: migration_20261222_162755_azure_media_object_key.up,
    down: migration_20261222_162755_azure_media_object_key.down,
    name: '20261222_162755_azure_media_object_key'
  },
];
