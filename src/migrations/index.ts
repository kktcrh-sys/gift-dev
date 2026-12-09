import * as migration_20261127_201450_initial from './20261127_201450_initial'
import * as migration_20261127_211334_media_object_key from './20261127_211334_media_object_key'
import * as migration_20261128_084116_owner_role from './20261128_084116_owner_role'
import * as migration_20261128_100305_enquiry_ip_hash from './20261128_100305_enquiry_ip_hash'
import * as migration_20261129_075108_mcp_api_keys from './20261129_075108_mcp_api_keys'
import * as migration_20261201_052558_tags_image from './20261201_052558_tags_image'

export const migrations = [
  {
    up: migration_20261127_201450_initial.up,
    down: migration_20261127_201450_initial.down,
    name: '20261127_201450_initial',
  },
  {
    up: migration_20261127_211334_media_object_key.up,
    down: migration_20261127_211334_media_object_key.down,
    name: '20261127_211334_media_object_key',
  },
  {
    up: migration_20261128_084116_owner_role.up,
    down: migration_20261128_084116_owner_role.down,
    name: '20261128_084116_owner_role',
  },
  {
    up: migration_20261128_100305_enquiry_ip_hash.up,
    down: migration_20261128_100305_enquiry_ip_hash.down,
    name: '20261128_100305_enquiry_ip_hash',
  },
  {
    up: migration_20261129_075108_mcp_api_keys.up,
    down: migration_20261129_075108_mcp_api_keys.down,
    name: '20261129_075108_mcp_api_keys',
  },
  {
    up: migration_20261201_052558_tags_image.up,
    down: migration_20261201_052558_tags_image.down,
    name: '20261201_052558_tags_image',
  },
]
