#!/usr/bin/env bash
# Puts a pull request's preview up on Coolify, or takes it down. Coolify never builds: each preview
# is an app made from an image preview.yml pushed to GHCR, in one Coolify project, on one server.
#
#   coolify.sh up PR TAG    make or update the app site-pr-PR from IMAGE:TAG, deploy it, wait for it
#   coolify.sh down PR      delete the app site-pr-PR
#
# Needs COOLIFY_URL (with or without https://), COOLIFY_TOKEN, COOLIFY_PROJECT, COOLIFY_SERVER and
# IMAGE. Apps are only ever looked up inside COOLIFY_PROJECT, so nothing else on the server is touched.
set -euo pipefail

host=${COOLIFY_URL#https://}
host=${host#http://}
host=${host%/}
base="https://$host/api/v1"
domain_suffix="preview.rivetsoft.org"

api() {
  local method=$1 path=$2 data=${3:-} out code
  out=$(mktemp)
  local args=(-sS -m 60 -o "$out" -w '%{http_code}' -X "$method" "$base$path"
    -H "Authorization: Bearer $COOLIFY_TOKEN" -H "Accept: application/json")
  if [ -n "$data" ]; then args+=(-H "Content-Type: application/json" -d "$data"); fi
  code=$(curl "${args[@]}") || { echo "Coolify didn't answer $method $path" >&2; rm -f "$out"; return 1; }
  if [ "${code:0:1}" != 2 ]; then
    echo "Coolify answered $method $path with HTTP $code: $(head -c 500 "$out")" >&2
    rm -f "$out"
    return 1
  fi
  cat "$out"
  rm -f "$out"
}

# The uuid of the app site-pr-PR in the project's production environment, or nothing.
find_app() {
  api GET "/projects/$COOLIFY_PROJECT/production" |
    jq -r --arg name "site-pr-$1" '[.applications[] | select(.name == $name) | .uuid][0] // empty'
}

# How long Coolify takes to answer, printed while a deploy runs, to see the server stays responsive.
pulse() {
  local t
  t=$(curl -sS -m 20 -o /dev/null -w '%{http_code} in %{time_total}s' "$base/version" -H "Authorization: Bearer $COOLIFY_TOKEN") || t="no answer in 20s"
  echo "  Coolify /version: $t"
}

up() {
  local pr=$1 tag=$2 app deployment status url
  url="https://$pr.$domain_suffix"
  app=$(find_app "$pr")
  if [ -z "$app" ]; then
    app=$(api POST /applications/dockerimage "$(jq -n \
      --arg project "$COOLIFY_PROJECT" --arg server "$COOLIFY_SERVER" \
      --arg image "$IMAGE" --arg tag "$tag" --arg url "$url" --arg pr "$pr" '{
        project_uuid: $project, server_uuid: $server, environment_name: "production",
        name: ("site-pr-" + $pr), description: ("rivetsoft.github.io pull request " + $pr),
        docker_registry_image_name: $image, docker_registry_image_tag: $tag,
        ports_exposes: "80", domains: $url,
        limits_memory: "128m", limits_cpus: "0.5",
        health_check_enabled: false, docker_images_to_keep: 1,
        instant_deploy: false
      }')" | jq -r .uuid)
    echo "Made app site-pr-$pr ($app)"
  else
    api PATCH "/applications/$app" "$(jq -n --arg tag "$tag" '{docker_registry_image_tag: $tag}')" >/dev/null
    echo "Updated app site-pr-$pr ($app) to $tag"
  fi

  deployment=$(api POST "/deploy?uuid=$app&force=false" | jq -r '.deployments[0].deployment_uuid')
  echo "Deploying ($deployment)"
  for _ in $(seq 1 60); do
    sleep 10
    status=$(api GET "/deployments/$deployment" | jq -r .status)
    echo "  $status"
    pulse
    case $status in
      finished) break ;;
      failed | cancelled*) echo "The deploy $status" >&2; return 1 ;;
    esac
  done
  [ "$status" = finished ] || { echo "The deploy didn't finish in 10 minutes" >&2; return 1; }

  # The first visit to a new address waits for its certificate.
  for _ in $(seq 1 30); do
    if curl -fs -m 20 -o /dev/null "$url/"; then
      echo "Serving at $url/"
      return 0
    fi
    sleep 10
  done
  echo "$url/ isn't answering over https" >&2
  return 1
}

down() {
  local pr=$1 app
  app=$(find_app "$pr")
  if [ -z "$app" ]; then
    echo "No app site-pr-$pr"
    return 0
  fi
  api DELETE "/applications/$app?delete_configurations=true&delete_volumes=true&docker_cleanup=true&delete_connected_networks=true" >/dev/null
  echo "Deleted app site-pr-$pr ($app)"
}

case ${1:-} in
  up) [[ ${2:-} =~ ^[0-9]+$ && -n ${3:-} ]] || { echo "usage: coolify.sh up PR TAG" >&2; exit 2; }; up "$2" "$3" ;;
  down) [[ ${2:-} =~ ^[0-9]+$ ]] || { echo "usage: coolify.sh down PR" >&2; exit 2; }; down "$2" ;;
  *) echo "usage: coolify.sh up PR TAG | down PR" >&2; exit 2 ;;
esac
