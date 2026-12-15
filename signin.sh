#!/usr/bin/env bash
# Signs in to Whiskmate in a headed browser and saves the authenticated
# storage state to .playwright-storage/auth.json.
# .playwright/cli.config.json loads that file into every playwright-cli session.
set -euo pipefail

cd "$(dirname "$0")"

BASE_URL="${BASE_URL:-http://localhost:4200}"
STORAGE_STATE=".playwright-storage/auth.json"
SESSION="signin"

# Demo credentials (see apps/whiskmate/src/app/authz/domain/user.ts).
USERNAME="cook"
PASSWORD="whiskmate"

pw() {
  npx --no-install playwright cli -s="$SESSION" "$@"
}

# The CLI config loads $STORAGE_STATE on open, so it must exist before signing in.
mkdir -p "$(dirname "$STORAGE_STATE")"
echo '{"cookies":[],"origins":[]}' > "$STORAGE_STATE"

trap 'pw close >/dev/null 2>&1 || true' EXIT

pw open "$BASE_URL/signin" --headed
pw fill "getByLabel('Username')" "$USERNAME"
pw fill "getByLabel('Password')" "$PASSWORD" --submit
pw run-code "async page => await page.getByRole('button', { name: 'SIGN OUT' }).waitFor()"
pw state-save "$STORAGE_STATE"

echo "Saved signed-in state to $STORAGE_STATE"
