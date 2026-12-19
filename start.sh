#!/bin/sh
# Учебный сервис счетов работает внутри, наружу смотрит только наш сервер
python service.py &
exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8080}"