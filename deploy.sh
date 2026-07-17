#!/usr/bin/env bash
# ────────────────────────────────────────────────────
# Prathi Stay – Production Deploy Script
# Target: /opt/prathi-app
# ────────────────────────────────────────────────────
set -euo pipefail

APP_DIR="/opt/prathi-app"
BACKEND_DIR="$APP_DIR/backend"
FRONTEND_DIR="$APP_DIR/frontend"
VENV_DIR="$BACKEND_DIR/.venv"

echo "=== Prathi Stay Deploy ==="

# 1. Stop existing services (if running)
echo "[1/6] Stopping services..."
sudo systemctl stop prathi-backend.service 2>/dev/null || true
sudo pkill -f "uvicorn app.main:app" 2>/dev/null || true
sudo pkill -f "vite preview" 2>/dev/null || true

# 2. Create target directories
echo "[2/6] Creating directories..."
sudo mkdir -p "$BACKEND_DIR" "$FRONTEND_DIR"

# 3. Copy backend
echo "[3/6] Deploying backend..."
sudo cp -r backend/app "$BACKEND_DIR/"
sudo cp -r backend/alembic "$BACKEND_DIR/"
sudo cp backend/alembic.ini "$BACKEND_DIR/"
sudo cp backend/requirements.txt "$BACKEND_DIR/"
sudo cp backend/.env "$BACKEND_DIR/"
sudo cp backend/seed.sql "$BACKEND_DIR/"

# 4. Python virtual env + deps
echo "[4/6] Setting up Python venv..."
cd "$BACKEND_DIR"
sudo python3 -m venv "$VENV_DIR" || python3 -m venv "$VENV_DIR"
sudo "$VENV_DIR/bin/pip" install --upgrade pip -q
sudo "$VENV_DIR/bin/pip" install -r requirements.txt -q

# 5. Run Alembic migrations + seed
echo "[5/6] Running DB migrations & seed..."
cd "$BACKEND_DIR"
sudo "$VENV_DIR/bin/python" -m alembic upgrade head || echo "Migrations skipped (DB may already be up-to-date)"
sudo "$VENV_DIR/bin/python" -m app.seed || echo "Seed skipped (data may already exist)"

# 6. Copy & build frontend
echo "[6/6] Deploying frontend..."
sudo rm -rf "$FRONTEND_DIR"/*
sudo cp -r frontend/dist/* "$FRONTEND_DIR/"

# ── Permissions ──
sudo chown -R "$USER:$USER" "$APP_DIR" 2>/dev/null || sudo chown -R 1000:1000 "$APP_DIR"
sudo chmod -R 755 "$APP_DIR"

echo ""
echo "=== Deploy Complete ==="
echo "  Backend : http://localhost:8031"
echo "  Frontend: http://localhost:5031"
echo "  API Docs: http://localhost:8031/docs"
echo ""
echo "Run the following to start services:"
echo "  sudo systemctl start prathi-backend"
echo "  cd $FRONTEND_DIR && python3 -m http.server 5031 &"
echo ""
echo "Or use: sudo systemctl start prathi-backend prathi-frontend"
