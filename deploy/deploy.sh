#!/usr/bin/env bash
# ============================================================================
# Portfolio Manager
# File: deploy/deploy.sh
# Version: 1.0.0
# Description: Deploys a release on the production server, verifies it and
#              rolls back to the previous release if it is not healthy (HT018)
# Author: Erickson Vergara
# Repository: https://github.com/ericksonvergara/portfolio-manager
# License: MIT
# ============================================================================
#
# Usage: deploy/deploy.sh <version> [source-dir]
#   version     release tag whose images are in GHCR, e.g. v0.9.0. An older tag
#               is a manual rollback.
#   source-dir  checkout of that tag (default: the repository of this script);
#               its deploy/ compose file and nginx/ config are used.
#
# Run by the self-hosted runner (.github/workflows/deploy.yml), already logged
# in to ghcr.io; it also works by hand on the server. Layout of DEPLOY_DIR:
#   .env                 secrets, written by hand on the server (chmod 600)
#   releases/<version>/  compose file and nginx config of each release
#   current              link to the release that is running
#   backups/             database dump taken before each deploy
#
# Optional environment: DEPLOY_DIR (/opt/portfolio-manager), HEALTH_TIMEOUT
# (240 s), KEEP_BACKUPS (10), KEEP_RELEASES (5), COMPOSE_PROJECT
# (portfolio-manager) and PULL=never to use images already on the machine
# (testing a release before it is published).
#
# Steps: copy the release files, back up the database, pull the images, start
# the stack and wait for /api/health and the home page. If the new release is
# not healthy in time, the previous one is started again and the script fails.
# Database migrations are not undone: the backup of this deploy is there for
# that (see docs/deploy/01-homelab.md).

set -euo pipefail

VERSION="${1:-}"
SOURCE_DIR="${2:-$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)}"
DEPLOY_DIR="${DEPLOY_DIR:-/opt/portfolio-manager}"
HEALTH_TIMEOUT="${HEALTH_TIMEOUT:-240}"
KEEP_BACKUPS="${KEEP_BACKUPS:-10}"
KEEP_RELEASES="${KEEP_RELEASES:-5}"
PROJECT="${COMPOSE_PROJECT:-portfolio-manager}"
PULL="${PULL:-always}"

log() { echo "[deploy] $*"; }

fail() {
  if [ -n "${GITHUB_ACTIONS:-}" ]; then
    echo "::error title=Deploy::$*"
  else
    echo "[deploy] ERROR: $*" >&2
  fi
  exit 1
}

# docker compose for one release: its own files, the shared .env and the images of that version.
compose() {
  local version="$1"
  shift
  APP_VERSION="$version" docker compose \
    --project-name "$PROJECT" \
    --env-file "$DEPLOY_DIR/.env" \
    --file "$DEPLOY_DIR/releases/$version/docker-compose.prod.yaml" \
    "$@"
}

check_input() {
  [[ "$VERSION" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "Usage: deploy.sh <version> [source-dir], e.g. v0.9.0 (got '$VERSION')."
  [ -f "$DEPLOY_DIR/.env" ] || fail "$DEPLOY_DIR/.env is missing: create it from deploy/production.env.example."
  [ -f "$SOURCE_DIR/deploy/docker-compose.prod.yaml" ] || fail "No deploy/docker-compose.prod.yaml in $SOURCE_DIR."
  if [ -n "$(find "$DEPLOY_DIR/.env" -perm /077)" ]; then
    log "WARNING: $DEPLOY_DIR/.env can be read by other users; run: chmod 600 $DEPLOY_DIR/.env"
  fi
}

current_release() {
  if [ -L "$DEPLOY_DIR/current" ]; then
    basename "$(readlink "$DEPLOY_DIR/current")"
  fi
}

prepare_release() {
  local target="$DEPLOY_DIR/releases/$VERSION"
  mkdir -p "$target/nginx"
  cp "$SOURCE_DIR/deploy/docker-compose.prod.yaml" "$target/docker-compose.prod.yaml"
  cp "$SOURCE_DIR/nginx/nginx.conf" "$target/nginx/nginx.conf"
  log "Release files of $VERSION in $target."
}

backup_database() {
  if [ -z "$(compose "$VERSION" ps --status running --quiet postgres 2>/dev/null)" ]; then
    log "No database running yet: no backup (first deploy)."
    return
  fi
  mkdir -p "$DEPLOY_DIR/backups"
  local file
  file="$DEPLOY_DIR/backups/$(date +%Y%m%d-%H%M%S)-before-$VERSION.sql.gz"
  # The credentials are those of the container itself: they never appear in this script or its log.
  compose "$VERSION" exec -T postgres sh -c 'pg_dump --clean --if-exists -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
    | gzip > "$file"
  chmod 600 "$file"
  log "Database backup: $file ($(du -h "$file" | cut -f1))."
  find "$DEPLOY_DIR/backups" -maxdepth 1 -name '*.sql.gz' -printf '%T@ %p\n' \
    | sort -rn | tail -n +"$((KEEP_BACKUPS + 1))" | cut -d' ' -f2- | xargs -r rm -f
}

start_release() {
  local version="$1"
  log "Starting $version..."
  if [ "$PULL" != never ]; then
    compose "$version" pull --quiet
  fi
  compose "$version" up --detach --remove-orphans
}

# Healthy = the backend answers UP (it started and reaches the database) and the home page loads,
# both through nginx, as a visitor would get them.
wait_until_healthy() {
  local version="$1"
  local deadline=$((SECONDS + HEALTH_TIMEOUT))
  local health
  while [ "$SECONDS" -lt "$deadline" ]; do
    health="$(compose "$version" exec -T nginx wget -qO- http://127.0.0.1/api/health 2>/dev/null || true)"
    if [[ "$health" == *'"UP"'* ]] \
      && compose "$version" exec -T nginx wget -q --spider http://127.0.0.1/ 2>/dev/null; then
      log "$version is healthy."
      return 0
    fi
    sleep 5
  done
  log "$version did not become healthy in ${HEALTH_TIMEOUT}s."
  return 1
}

finish() {
  ln -sfn "releases/$VERSION" "$DEPLOY_DIR/current"
  # Old release folders (the images of any tag can still be pulled from GHCR for a rollback).
  find "$DEPLOY_DIR/releases" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %f\n' \
    | sort -rn | tail -n +"$((KEEP_RELEASES + 1))" | cut -d' ' -f2- \
    | while read -r old; do
        [ "$old" = "$VERSION" ] || rm -rf "${DEPLOY_DIR:?}/releases/$old"
      done
  docker image prune --force > /dev/null
  log "Deployed $VERSION."
}

roll_back() {
  local previous="$1"
  log "Logs of the backend of $VERSION:"
  compose "$VERSION" logs --no-color --tail 100 backend || true
  if [ -z "$previous" ] || [ "$previous" = "$VERSION" ]; then
    fail "$VERSION is not healthy and there is no previous release to go back to."
  fi
  log "Rolling back to $previous..."
  start_release "$previous"
  if wait_until_healthy "$previous"; then
    fail "$VERSION is not healthy: rolled back to $previous, which is running."
  fi
  fail "$VERSION is not healthy and the rollback to $previous is not healthy either: check the server."
}

main() {
  check_input
  local previous
  previous="$(current_release)"
  log "Deploying $VERSION (running now: ${previous:-nothing})."
  prepare_release
  backup_database
  start_release "$VERSION"
  if wait_until_healthy "$VERSION"; then
    finish
  else
    roll_back "$previous"
  fi
}

main
