#!/usr/bin/env bash
set -euo pipefail

# Run from any directory with kind, Docker, kubectl, Helm and Node installed.
cd "$(dirname "$0")/.."
for tool in kind docker kubectl helm node; do
  command -v "$tool" >/dev/null || { echo "Missing required command: $tool" >&2; exit 1; }
done

scratch="$(mktemp -d)"
name="cnpg-smoke-$(basename "$scratch" | tr '[:upper:]' '[:lower:]' | tr -cd 'a-z0-9')"
export KUBECONFIG="$scratch/kubeconfig"
export ALCHEMY_DIR="$scratch/alchemy"
export CNPG_SMOKE_CONTEXT="kind-$name"
touch "$scratch/empty.env"
k() { kubectl --context "$CNPG_SMOKE_CONTEXT" "$@"; }
cleanup() {
  local status=$?
  if (( status != 0 )) && [[ -s "$KUBECONFIG" ]]; then
    k get pods -A >&2 || true
    k get clusters,databaseroles,databases,backups -o yaml >&2 || true
  fi
  kind delete cluster --name "$name" --kubeconfig "$KUBECONFIG" || true
  rm -rf -- "$scratch"
}
trap cleanup EXIT

kind create cluster --name "$name" --image kindest/node:v1.34.3 \
  --kubeconfig "$KUBECONFIG" --wait 120s
k create namespace cnpg-system
k apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.20.2/cert-manager.yaml
k wait --for=condition=Available -n cert-manager deployment --all --timeout=180s
helm template cloudnative-pg cloudnative-pg --repo https://cloudnative-pg.github.io/charts \
  --version 0.29.0 --show-only templates/crds/crds.yaml | k apply --server-side -f -
helm template plugin-barman-cloud plugin-barman-cloud --repo https://cloudnative-pg.github.io/charts \
  --version 0.8.0 --show-only templates/crds/crds.yaml | k apply --server-side -f -
crds=(clusters.postgresql.cnpg.io databaseroles.postgresql.cnpg.io databases.postgresql.cnpg.io objectstores.barmancloud.cnpg.io)
k wait --for=condition=Established --timeout=120s crd "${crds[@]}"

alchemy() {
  node node_modules/alchemy/bin/cli.js "$1" scripts/fixtures/cnpg-smoke.ts \
    --stage smoke --env-file "$scratch/empty.env" --yes --no-input "${@:2}"
}

CNPG_SMOKE_STACK=charts alchemy deploy --include Operator
k rollout status -n cnpg-system deployment/cloudnative-pg --timeout=180s
CNPG_SMOKE_STACK=charts alchemy deploy
k rollout status -n cnpg-system deployment/plugin-barman-cloud --timeout=180s

# Disposable S3-compatible endpoint; these credentials are only for the test.
k create secret generic backup-credentials \
  --from-literal=accessKeyId=smoke --from-literal=secretAccessKey=cnpg-smoke-password
k apply -f - <<'YAML'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: seaweedfs
spec:
  selector:
    matchLabels: { app: seaweedfs }
  template:
    metadata:
      labels: { app: seaweedfs }
    spec:
      containers:
        - name: seaweedfs
          image: chrislusf/seaweedfs:4.04
          args: ["mini", "-dir=/data"]
          env:
            - name: S3_BUCKET
              value: cnpg-smoke
            - name: AWS_ACCESS_KEY_ID
              valueFrom:
                secretKeyRef: { name: backup-credentials, key: accessKeyId }
            - name: AWS_SECRET_ACCESS_KEY
              valueFrom:
                secretKeyRef: { name: backup-credentials, key: secretAccessKey }
          readinessProbe:
            tcpSocket: { port: 8333 }
---
apiVersion: v1
kind: Service
metadata:
  name: seaweedfs
spec:
  selector: { app: seaweedfs }
  ports:
    - port: 8333
YAML
k rollout status deployment/seaweedfs --timeout=180s

alchemy deploy --include Postgres
k wait --for=condition=Ready cluster/postgres --timeout=300s
alchemy deploy --include Database
k wait --for=jsonpath='{.status.applied}'=true databaserole/smoke-role --timeout=180s
k wait --for=jsonpath='{.status.applied}'=true database/smoke-db --timeout=180s

# Commit data before creating the schedule so the first backup must contain it.
k exec -i postgres-1 -c postgres -- psql -X -v ON_ERROR_STOP=1 -d smoke_db <<'SQL'
CREATE TABLE backup_probe (id integer PRIMARY KEY, value text NOT NULL);
INSERT INTO backup_probe VALUES (1, 'written-before-backup');
SQL
alchemy deploy --include Backup
k wait --for=create backup --all --timeout=120s
k wait --for=jsonpath='{.status.phase}'=completed backup --all --timeout=300s

alchemy deploy --include Restore
k wait --for=condition=Ready cluster/postgres-restore --timeout=300s
restored="$(k exec postgres-restore-1 -c postgres -- psql -XAt -v ON_ERROR_STOP=1 \
  -d smoke_db -c 'SELECT value FROM backup_probe WHERE id = 1')"
if [[ "$restored" != "written-before-backup" ]]; then
  echo "Unexpected value from the restored database: $restored" >&2
  exit 1
fi
echo "Restored backup contains the expected row."

CNPG_SMOKE_STACK=charts alchemy destroy
k get crd "${crds[@]}"
k get namespace cnpg-system
k get cluster/postgres database/smoke-db databaserole/smoke-role objectstore/store
