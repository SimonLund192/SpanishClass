-include .env
export

.PHONY: air migrate-up migrate-down seed test build

air:
	air

build:
	go build -o ./tmp/server ./cmd/server

test:
	go test ./...

migrate-up:
	migrate -path ./migrations -database "$(DATABASE_URL)" up

migrate-down:
	migrate -path ./migrations -database "$(DATABASE_URL)" down

seed:
	/opt/homebrew/opt/libpq/bin/psql "$(DATABASE_URL)" -f ./seed/curriculum.sql

# Run migrate-up then seed
db-setup: migrate-up seed
