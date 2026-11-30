# Runbook — HighErrorRate (myapp)

## 🚨 Alerte
**Nom :** `HighErrorRate`  
**Sévérité :** `critical`  
**Condition :** Le ratio de réponses HTTP 5xx dépasse **10 %** pendant **2 minutes** consécutives.

## 🔍 Symptômes
- Les utilisateurs voient des erreurs 500 / pages blanches.
- Le panel *Errors* du dashboard **Golden Signals - myapp** est au-dessus du seuil rouge.
- Augmentation visible des logs d'erreur côté backend.

## ⚡ Vérifications rapides (≤ 2 min)
1. **Vérifier l'état des pods**  
   ```bash
   kubectl get pods -n pr-43 -l app=myapp

## 🛠️ Mitigation

| Cause probable | Action |
|---|---|
| Pod en `CrashLoopBackOff` | `kubectl rollout restart deployment/myapp -n pr-43` |
| Déploiement récent défaillant | `kubectl rollout undo deployment/myapp -n pr-43` |
| Dépendance externe KO (DB, API tierce) | Vérifier la connectivité et basculer en mode dégradé |
| Saturation CPU/mémoire | Scale up : `kubectl scale deployment/myapp -n pr-43 --replicas=3` |