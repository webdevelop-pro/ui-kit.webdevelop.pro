#!/bin/sh

set -eu

PROJECT_NAME=ui-kit-webdevelop-pro
APP_DIR=apps/v4
PAGES_DIST_DIR=$APP_DIR/.output/public
NUXT_BUILD_DIR=$APP_DIR/.nuxt

has_package_script() {
  node -e "const scripts = require('./package.json').scripts || {}; process.exit(Object.prototype.hasOwnProperty.call(scripts, process.argv[1]) ? 0 : 1)" "$1"
}

load_env_if_exists() {
  env_file=$1

  if [ -f "$env_file" ]; then
    set -a
    # shellcheck disable=SC1090
    . "$env_file"
    set +a
  fi
}

purge_cache() {
  # Usage: purge_cache url1 [url2 ...]
  if [ -z "${CF_ZONE_ID:-}" ] || [ -z "${CF_API_KEY:-}" ]; then
    echo "CF_ZONE_ID or CF_API_KEY is not set; skipping cache purge"
    return 0
  fi

  if [ $# -eq 0 ]; then
    echo "No URLs provided for purge; skipping"
    return 0
  fi

  URLS_JSON=$(printf '"%s",' "$@" | sed 's/,$//')
  curl -X POST "https://api.cloudflare.com/client/v4/zones/$CF_ZONE_ID/purge_cache" \
    -H "Authorization: Bearer $CF_API_KEY" \
    -H "Content-Type: application/json" \
    --data "{\"files\":[${URLS_JSON}]}" || true
}

purge_cache_from_env() {
  if [ -z "${CF_PURGE_URLS:-}" ]; then
    echo "CF_PURGE_URLS is not set; skipping cache purge"
    return 0
  fi

  # Expects a space-separated list of absolute URLs.
  # shellcheck disable=SC2086
  set -- $CF_PURGE_URLS
  purge_cache "$@"
}

build_dist() {
  pnpm run build
}

deploy_pages() {
  deploy_branch=$1
  short_sha=$(git rev-parse --short HEAD)

  echo "Deploying ${PROJECT_NAME} from ${PAGES_DIST_DIR} to branch ${deploy_branch} at ${short_sha}"
  build_dist
  npx wrangler pages deploy "$PAGES_DIST_DIR" \
    --project-name="$PROJECT_NAME" \
    --commit-dirty true \
    --branch "$deploy_branch" \
    --commit-hash "$short_sha" \
    --commit-message "$short_sha"
}

case "${1:-help}" in

run-dev)
  pnpm  run dev
  ;;

install)
  pnpm install
  ;;

lint)
  shift
  if has_package_script lint; then
    pnpm run lint -- "$@"
  else
    echo "No lint script configured in package.json; skipping"
  fi
  ;;

tests|test)
  shift
  if has_package_script test; then
    pnpm run test -- "$@"
  else
    npx vitest run "$@"
  fi
  ;;

build)
  build_dist
  ;;

preview)
  pnpm run preview
  ;;

purge-cache)
  shift || true
  if [ $# -gt 0 ]; then
    purge_cache "$@"
  else
    purge_cache_from_env
  fi
  ;;

deploy)
  load_env_if_exists ".master.env"
  deploy_pages "main"
  if [ -z "${CI:-}" ]; then
    purge_cache_from_env
  fi
  ;;

help)
  cat <<'EOF'
install
run-dev
lint
tests
build
preview
purge-cache
deploy
deploy-dev
deploy-master
help
EOF
  ;;

*)
  echo "unknown ${1:-}, try help"
  exit 1
  ;;

esac
