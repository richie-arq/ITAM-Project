.PHONY: help install migrate run test docker-up docker-down clean

help:
	@echo "Available commands:"
	@echo "  make install        - Install dependencies"
	@echo "  make migrate        - Run database migrations"
	@echo "  make run            - Run development server"
	@echo "  make test           - Run tests"
	@echo "  make docker-up      - Start Docker containers"
	@echo "  make docker-down    - Stop Docker containers"
	@echo "  make docker-logs    - View Docker logs"
	@echo "  make clean          - Remove generated files"

install:
	@echo "Installing dependencies..."
	pip install -r requirements.txt

migrate:
	@echo "Running database migrations..."
	alembic upgrade head

run:
	@echo "Starting development server..."
	uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

test:
	@echo "Running tests..."
	pytest -v

docker-up:
	@echo "Starting Docker containers..."
	docker-compose up -d

docker-down:
	@echo "Stopping Docker containers..."
	docker-compose down

docker-logs:
	@echo "Showing Docker logs..."
	docker-compose logs -f backend

docker-restart:
	@echo "Restarting Docker containers..."
	docker-compose restart

clean:
	@echo "Cleaning up..."
	find . -type d -name __pycache__ -exec rm -rf {} +
	find . -type f -name "*.pyc" -delete
	rm -rf build/ dist/ *.egg-info/
	rm -rf .pytest_cache/ .coverage htmlcov/
	rm -rf logs/*.log
