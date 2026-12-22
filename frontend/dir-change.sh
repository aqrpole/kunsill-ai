cd ~/kunsill-ai/frontend
sed -i 's/PENDING_REVIEW/ESCALATE/g' components/analytics/analyticsService.js

# Verify zero old statuses and zero public citations remain
grep -rn "PENDING_REVIEW\|AI_TRIAGED" app/ components/ || echo "Clean: no old statuses found"
grep -rn "citedSources" components/checkStatus/ || echo "Clean: no citations in public check-status"
