#changes
- when restrat complete project remove hash(#) from postgres password

# kunsill-ai
Pilot AI CRM for managing high-volume, multi-channel citizen requests across Local Councils (Email, WhatsApp, Facebook, and ++)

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
