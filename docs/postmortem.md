# Incident Postmortem – HighErrorRate

## 1. Summary and Impact

We deployed a faulty version of our backend. The application returned HTTP 500 errors. We used a rollback to restore the application.

## 2. Timeline (UTC)

| Time | Event |
|---|---|
| 23:32 | Faulty version deployed |
| 23:39 | Alert triggered |
| 23:46 | Rollback started |
| 23:49 | Application recovered |

## 3. Root Cause

The new backend version returned HTTP 500 errors on the `/slow` endpoint.

## 4. Contributing Factors

- No test to detect this error before deployment.
- The health check did not detect the problem.

## 5. What Went Well

- Prometheus detected the errors.
- Grafana helped us see the problem.
- The rollback restored the application.

## 6. What Went Poorly

- The problem was not detected before deployment.
- We had to perform the rollback manually.
