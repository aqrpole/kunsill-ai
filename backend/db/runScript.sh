cd /home/ashwini/kunsill-ai/backend/db

# 1. Wipe existing schema & data
docker exec -i kunsillAiPostgres psql -U kunsill_admin -d kunsill_ai -v ON_ERROR_STOP=1 \
  -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"

# 2. Run all 4 new scripts in order
docker exec -i kunsillAiPostgres psql -U kunsill_admin -d kunsill_ai -v ON_ERROR_STOP=1 < 01InitSchema.sql
docker exec -i kunsillAiPostgres psql -U kunsill_admin -d kunsill_ai -v ON_ERROR_STOP=1 < 02InitHistoryAndAttachments.sql
docker exec -i kunsillAiPostgres psql -U kunsill_admin -d kunsill_ai -v ON_ERROR_STOP=1 < 03InitWorkerFactsAndAlerts.sql
docker exec -i kunsillAiPostgres psql -U kunsill_admin -d kunsill_ai -v ON_ERROR_STOP=1 < 04SeedDemoData.sql

# to see users
docker exec -i kunsillAiPostgres psql -U kunsill_admin -d kunsill_ai \
  -c "\d users" \
  -c "SELECT username, email, auth_provider, password_hash IS NOT NULL AS has_password FROM users ORDER BY username;"

# to see cases
docker exec -i kunsillAiPostgres psql -U kunsill_admin -d kunsill_ai   -c "SELECT id, council_code, channel, citizen_name, citizen_email, citizen_phone, status, message, created_at FROM cases ORDER BY created_at DESC LIMIT 20;"
