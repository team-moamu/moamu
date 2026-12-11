# AWS-RunShellScript executes this file as root on the existing EC2 host.
moamu_dir="${MOAMU_DIR:-/opt/moamu}"
cd "$moamu_dir"
test -f compose.yaml
test -f prod.env
test -f api-secrets.env
test -f ai-secrets.env

registry="${WEB_IMAGE%%/*}"
aws ecr get-login-password --region ap-northeast-2 | docker login --username AWS --password-stdin "$registry"

override="$moamu_dir/compose.cloud-images.yaml"
previous="$moamu_dir/compose.cloud-images.previous.yaml"
if [ -f "$override" ]; then
    cp "$override" "$previous"
else
    rm -f "$previous"
fi

cat > "$override.tmp" <<EOF
services:
  web:
    image: "$WEB_IMAGE"
  api:
    image: "$API_IMAGE"
  ai:
    image: "$AI_IMAGE"
EOF
chmod 600 "$override.tmp"
docker compose -f compose.yaml -f "$override.tmp" config --quiet
mv "$override.tmp" "$override"

rollback() {
    echo "Health check failed; restoring previous Compose images" >&2
    if [ -f "$previous" ]; then
        cp "$previous" "$override"
        docker compose -f compose.yaml -f "$override" up -d --no-deps ai api web
    else
        rm -f "$override"
        docker compose -f compose.yaml up -d --no-deps ai api web
    fi
    exit 1
}

docker compose -f compose.yaml -f "$override" pull ai api web || rollback
docker compose -f compose.yaml -f "$override" up -d --no-deps ai api web || rollback

ready=0
for attempt in $(seq 1 36); do
    if curl -fsS --max-time 5 http://127.0.0.1/health >/dev/null && \
       curl -fsS --max-time 5 http://127.0.0.1/ >/dev/null && \
       docker compose -f compose.yaml -f "$override" exec -T ai python -c \
         'import urllib.request; urllib.request.urlopen("http://127.0.0.1:8000/healthz", timeout=5)' >/dev/null; then
        ready=1
        break
    fi
    sleep 5
done
if [ "$ready" -ne 1 ]; then
    rollback
fi
echo "Deployment healthy: web, API, AI"
