# Runbook – HighErrorRate

This alert is triggered when the HTTP error rate exceeds 10% for 2 minutes.

## 1. Symptoms

- Increase in HTTP 500 errors.
- High error rate in Grafana.
- HighErrorRate alert in FIRING state.

## 2. Quick checks

- Check the error rate in Grafana.
- Check the pods:

  `kubectl get pods -n dev`

- Check the backend logs:

  `kubectl logs -n dev -l app=myapp -c backend --tail=50`

## 3. Mitigation steps

- Stop the error generator if it is a test.
- If a deployment caused the problem, roll back:

  `kubectl rollout undo deployment/myapp -n dev`

- Check the deployment status:

  `kubectl rollout status deployment/myapp -n dev`

- Send healthy requests and verify that the error rate decreases below 10% and the alert returns to INACTIVE.