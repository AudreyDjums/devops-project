# Postmortem — myapp Incident: Faulty Image in Production

- **Incident date:** 2025-11-30
- **Total duration:** ~8 minutes
- **Severity:** Critical (service fully unavailable)
- **Author:** Audrey Djums
- **Status:** Resolved

---

## 📄 Summary

A deployment of the `myapp` application in the `pr-43` namespace was pushed with a non-existent image tag (`ghcr.io/audreydjums/devops-project:broken-sabotage`). The new pod never started (`ImagePullBackOff`), making the application fully unavailable for approximately 8 minutes. The incident was detected via the Grafana dashboard and the Prometheus `TargetDown` alert, then mitigated by rolling back to the previous version.

---

## 🎯 Impact

- **Availability:** 0% for ~5 minutes (from detection to end of rollback)
- **Affected requests:** 100% of user requests failed during the incident window
- **Triggered alerts:** `TargetDown`, `HighErrorRate`
- **Affected users:** all users of the `pr-43` environment

---

## ⏱️ Timeline

| Time  | Event |
|-------|-------|
| 14:32 | `broken-sabotage` image deployed (root cause of the incident) |
| 14:33 | Pod enters `ImagePullBackOff`, Prometheus loses the target |
| 14:34 | `TargetDown` alert triggered in Prometheus |
| 14:35 | Incident detected via the Grafana dashboard (Traffic drops to 0) |
| 14:36 | `kubectl get pods` → faulty pod identified |
| 14:37 | `kubectl rollout undo deployment/myapp -n pr-43` executed |
| 14:38 | New pod `Running`, Prometheus target back UP |
| 14:40 | Metrics back to normal, alert resolved |

---

## 🔍 Root Cause

A deployment was pushed with a **non-existent image tag** on the GHCR registry. Kubernetes was unable to pull the image, the pod stayed stuck in `ImagePullBackOff`, and the previous pod was replaced without sufficient health-check validation.

**Contributing factors:**
- No automated validation of the image tag before deployment (no CI check).
- No strict `readinessProbe` that would have prevented the old pod from being removed before the new one was ready.

---

## ✅ What went well

- **Observability in place:** the Golden Signals dashboard made the incident immediately visible.
- **Effective Prometheus alerting:** `TargetDown` fired quickly.
- **Simple and fast rollback:** `kubectl rollout undo` restored the service in under a minute.
- **Clear timeline** thanks to Kubernetes and Prometheus timestamps.

---

## ❌ What went wrong

- No automated check for the existence of the image tag before running `kubectl set image`.
- The dashboard has no alert on `Pods not Ready > 1 min`, which would have detected the incident even earlier.
- The runbook exists but was not consulted during the incident — a reflex that needs to be built.

---

## 🛠️ Corrective Actions

| # | Action | Owner | Deadline |
|---|--------|-------|----------|
| 1 | Add a CI check that validates the image tag exists on GHCR before deployment | Dev | +1 week |
| 2 | Add a Prometheus `KubePodNotReady` alert on the `pr-43` namespace | Platform | +3 days |
| 3 | Strengthen the `readinessProbe` on myapp to avoid immediate traffic loss | Dev | +1 week |
| 4 | Run a quarterly incident-simulation drill to practice the runbook | Team | recurring |

---

## 🤝 Blameless Note

This postmortem is **blameless**: the goal is not to assign blame but to **understand the systemic weaknesses** that allowed the incident to happen and to **put safeguards in place** to prevent it from happening again. Human error is always a symptom of insufficient processes, not of individual fault.