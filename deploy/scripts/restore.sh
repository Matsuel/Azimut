#!/usr/bin/env bash
# Restaure une sauvegarde dans une base vide à côté de la base en service, puis compare les deux table par table.
# La base en service n'est jamais modifiée ; `<base>_restore` est recréée à chaque appel.
# Usage : restore.sh <dev> <trading|notifications> [fichier.dump]   (par défaut, la sauvegarde la plus récente)
set -euo pipefail

env_name="${1:?Usage : restore.sh <dev> <trading|notifications> [fichier.dump]}"
base="${2:?Usage : restore.sh <dev> <trading|notifications> [fichier.dump]}"
file="${3:-}"
case "$base" in trading | notifications) ;; *) echo "Base inconnue : $base" >&2; exit 1 ;; esac

k=(kubectl -n "azimut-${env_name}")
target="${base}_restore"
reader="${base}-backup-reader"
primary="$("${k[@]}" get cluster.postgresql.cnpg.io "${base}-db" -o jsonpath='{.status.currentPrimary}')"
image="$("${k[@]}" get cluster.postgresql.cnpg.io "${base}-db" -o jsonpath='{.spec.imageName}')"
in_db() { "${k[@]}" exec -i "$primary" -c postgres -- "$@"; }

# Pod de passage : le volume des sauvegardes n'est monté nulle part en dehors du CronJob
trap '"${k[@]}" delete pod "$reader" --ignore-not-found --wait=false >/dev/null' EXIT
"${k[@]}" apply -f - >/dev/null <<POD
apiVersion: v1
kind: Pod
metadata: { name: $reader }
spec:
  restartPolicy: Never
  activeDeadlineSeconds: 900
  securityContext: { runAsNonRoot: true, runAsUser: 26, runAsGroup: 26, fsGroup: 26 }
  containers:
    - name: reader
      image: $image
      command: [sleep, "900"]
      volumeMounts: [{ name: backups, mountPath: /backups, readOnly: true }]
      securityContext: { allowPrivilegeEscalation: false, capabilities: { drop: [ALL] } }
  volumes: [{ name: backups, persistentVolumeClaim: { claimName: ${base}-backups, readOnly: true } }]
POD
"${k[@]}" wait --for=condition=Ready "pod/$reader" --timeout=120s >/dev/null

[ -n "$file" ] || file="$("${k[@]}" exec "$reader" -- bash -c "ls /backups/${base}-*.dump | sort | tail -1 | xargs basename")"
[ -n "$file" ] || { echo "Aucune sauvegarde de $base" >&2; exit 1; }
echo "▶ $file → $target"

started="$(date +%s)"
in_db dropdb --if-exists "$target"
in_db createdb --owner="$base" "$target"
"${k[@]}" exec "$reader" -- cat "/backups/$file" | in_db pg_restore --exit-on-error --no-owner --role="$base" --dbname="$target"
echo "✓ restaurée en $(($(date +%s) - started)) s"

# Nombre de lignes et empreinte du contenu de chaque table, dans un ordre fixe
fingerprint="
SELECT table_name, (xpath('/row/n/text()', x))[1] AS lignes, (xpath('/row/h/text()', x))[1] AS empreinte
FROM (
    SELECT table_name, query_to_xml(format('SELECT count(*) AS n, coalesce(md5(string_agg(t::text, chr(10) ORDER BY t::text)), ''-'') AS h FROM %I.%I t', table_schema, table_name), false, true, '') AS x
    FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
) tables ORDER BY table_name"
live="$(in_db psql -d "$base" -tA -F ' ' -c "$fingerprint")"
restored="$(in_db psql -d "$target" -tA -F ' ' -c "$fingerprint")"
echo "$restored" | column -t
if [ "$live" = "$restored" ]; then
    echo "✓ $target est identique à $base"
else
    echo "✗ écarts avec $base (normal si la base a changé depuis la sauvegarde) :" >&2
    diff <(echo "$live") <(echo "$restored") >&2 || true
    exit 1
fi
