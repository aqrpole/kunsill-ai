#changes
- when restrat complete project remove hash(#) from postgres password

# kunsill-ai
Pilot AI CRM for managing high-volume, multi-channel citizen requests across Local Councils (Email, WhatsApp, Facebook, and ++)

# `AI_MOCK_MODE` = false means not using kuncill-knowledge RAG service

# front end
npx next telemetry disable
across containers is still an issue?chk

# Postgres commands
`docker exec -it kunsillAiPostgres bash`
`psql -U kunsill_admin -d kunsill_ai`
`\c kunsill_ai`
`\dt`

# add case (web form intake)
curl -X POST http://192.168.1.150:4000/api/v1/channels/web \
  -H "Content-Type: application/json" \
  -d '{"council":"Santa Lucija","citizenName":"Maria Borg","contact":"+35679001234","message":"Bonġu, il-bozza fit-triq ma ta
ħdimx."}'


# to run the normal sever backend
`npm run dev`
# for AI worker to run standalone
`npm run worker:dev`

# for kuncill-ai we need a model=llama3.1 and for knowledge we need another = nomic-embed-text
`docker exec -it kunsillOllama ollama list`
`docker exec -it kunsillOllama ollama pull llama3.1`
`docker exec -it kunsillOllama ollama rm llama3.1`

# # Check which models are actually loaded in RAM right now
docker exec -it kunsillOllama ollama ps

# Test cases for backend kuncill-ai without running kuncill-knowledge
## Test 1: FAQ (should pull Santa Lucija hours from Postgres and move to AI_SOLUTION)
curl -X POST http://127.0.0.1:4000/api/v1/channels/web \
  -H "Content-Type: application/json" \
  -d '{"council":"Santa Lucija","citizenName":"Joe Borg","contact":"joe@example.com","message":"What are the council office opening hours?"}'

## Test 2: Physical fault (should move to PENDING_REVIEW with Enemalta dependency)
curl -X POST http://127.0.0.1:4000/api/v1/channels/web \
  -H "Content-Type: application/json" \
  -d '{"council":"Santa Lucija","citizenName":"Maria Vella","contact":"maria@example.com","message":"Broken street light outside Triq il-Kbira."}'

## Test 3: Dry-run check (zero DB writes)
curl -X POST http://127.0.0.1:4000/api/v1/triage/dry-run \
  -H "Content-Type: application/json" \
  -d '{"council":"Santa Lucija","message":"Broken street light outside Triq il-Kbira."}'
