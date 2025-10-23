# Makefile for easy Docker commands

.PHONY: up down build dev logs clean

up:
	docker-compose up -d

down:
	docker-compose down

build:
	docker-compose build

dev:
	docker-compose -f docker-compose.dev.yml up

logs:
	docker-compose logs -f

clean:
	docker-compose down -v
	docker system prune -f

mongo-shell:
	docker exec -it notes-mongodb mongo -u admin -p password123 --authenticationDatabase admin notes-app

backend-logs:
	docker logs -f notes-backend

frontend-logs:
	docker logs -f notes-frontend