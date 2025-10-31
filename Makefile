up:
	docker compose up -d --build

down:
	docker compose down -v

logs:
	docker compose logs -f --tail=200

api:
	docker compose exec api uvicorn services.api.main:app --reload --host 0.0.0.0 --port 8000

ui:
	docker compose exec ui npm run dev

ingestors:
	@echo "(stub) run ingestors locally or via separate containers"

processors:
	@echo "(stub) run processors locally or via separate containers"
