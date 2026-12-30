{{/* Étiquettes communes : permettent de retrouver les objets du service (kubectl get all -l app.kubernetes.io/name=<service>). */}}
{{- define "azimut.labels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/part-of: azimut
{{- end }}

{{- define "azimut.selector" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
{{- end }}
