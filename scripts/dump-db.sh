#!/bin/bash
# Dump the local Payload Postgres DB to db/snapshot.sql for use in GitHub Actions CI.
# Run this whenever you want to update the CI snapshot with your latest local data.
# Then commit the updated db/snapshot.sql.
#
# The repo is public, so admin account data (email, password hash, sessions) and the
# admin-only tables that reference it are left out. Table structure is kept; rows are not.
# This makes the snapshot a CI build input, NOT a full backup of your database.
set -e

# Always write to <repo>/db/, whatever folder this is run from.
cd "$(dirname "$0")/.."

DUMP_FILE="db/snapshot.sql"
CONTAINER=$(docker ps --filter "name=redletterclay-db" --format "{{.Names}}" | head -1)

if [ -z "$CONTAINER" ]; then
  echo "Error: Could not find a running postgres container."
  echo "Make sure your Docker stack is running: docker compose up -d"
  exit 1
fi

EXCLUDE_DATA=(
  --exclude-table-data=public.users
  --exclude-table-data=public.users_sessions
  --exclude-table-data=public.payload_preferences
  --exclude-table-data=public.payload_preferences_rels
  --exclude-table-data=public.payload_locked_documents
  --exclude-table-data=public.payload_locked_documents_rels
  --exclude-table-data=public.payload_query_presets
  --exclude-table-data=public.payload_query_presets_rels
)

mkdir -p db
echo "→ Dumping database from $CONTAINER..."
docker exec "$CONTAINER" pg_dump -U payload -d payload --no-owner --no-privileges -Fp "${EXCLUDE_DATA[@]}" > "$DUMP_FILE"
echo "→ Saved to $DUMP_FILE ($(du -h "$DUMP_FILE" | cut -f1))"
echo "→ Done. Commit db/snapshot.sql to update the CI snapshot."
