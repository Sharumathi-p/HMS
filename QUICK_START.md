# 🚀 Quick Start Guide - Pull from GitHub and Run

## Step 1: Clone the Repository

```powershell
# Navigate to your HMS directory
cd d:\HMS

# Clone the v1 branch
git clone -b v1 https://github.com/PRAVEEN1000-7/Hospital_Management_System.git v1

# Navigate to project
cd v1
```

## Step 2: Database Setup

### 2.1 Create Database and User

```powershell
# Open PostgreSQL command line
psql -U postgres

# Run these SQL commands:
```

```sql
CREATE USER hospital_admin WITH PASSWORD 'HMS@2026';
CREATE DATABASE hospital_management;
GRANT ALL PRIVILEGES ON DATABASE hospital_management TO hospital_admin;
\c hospital_management
GRANT ALL ON SCHEMA public TO hospital_admin;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO hospital_admin;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO hospital_admin;
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
\q
```

### 2.2 Run Database Scripts

```powershell
cd d:\HMS\v1\database
$env:PGPASSWORD="HMS@2026"

# Execute scripts in order
psql -h localhost -U hospital_admin -d hospital_management -f scripts\001_create_schema.sql
psql -h localhost -U hospital_admin -d hospital_management -f scripts\002_migrate_patient_fields.sql
psql -h localhost -U hospital_admin -d hospital_management -f scripts\003_global_and_user_mgmt.sql
psql -h localhost -U hospital_admin -d hospital_management -f scripts\004_create_hospital_details.sql
psql -h localhost -U hospital_admin -d hospital_management -f migrations\001_add_user_profile_fields.sql
psql -h localhost -U hospital_admin -d hospital_management -f migrations\002_add_employee_sequences_and_indexes.sql
psql -h localhost -U hospital_admin -d hospital_management -f migrations\003_backfill_employee_ids.sql
psql -h localhost -U hospital_admin -d hospital_management -f seeds\seed_data.sql
```

## Step 3: Backend Setup

```powershell
cd d:\HMS\v1\backend

# Create virtual environment
python -m venv venv

# Activate (if execution policy error, run: Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser)
.\venv\Scripts\Activate.ps1

# Install dependencies
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### Create Backend .env File

```powershell
# Create .env in backend folder
New-Item -Path .env -ItemType File -Force
```

Add this content to `backend\.env`:

```env
APP_NAME=Hospital Management System
APP_VERSION=1.0.0
DEBUG=True

DATABASE_URL=postgresql://hospital_admin:HMS%402026@localhost:5432/hospital_management

SECRET_KEY=ecb11559e040a01fd00456e98845390b186fac7e257041cd73ae2700cc9f193b
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

CORS_ORIGINS=["http://localhost:5173"]
```

## Step 4: Frontend Setup

```powershell
cd d:\HMS\v1\frontend

# Install dependencies
npm install
```

### Create Frontend .env File

```powershell
New-Item -Path .env -ItemType File -Force
```

Add this content to `frontend\.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

## Step 5: Run the Application

### Option A: Use Automated Script (Recommended)

```powershell
cd d:\HMS\v1
.\start-all.ps1
```

### Option B: Manual Start (Two Terminals)

**Terminal 1 - Backend:**
```powershell
cd d:\HMS\v1\backend
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 - Frontend:**
```powershell
cd d:\HMS\v1\frontend
npm run dev
```

## Step 6: Access the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:8000
- **API Docs:** http://localhost:8000/docs

### Default Login

- **Username:** `superadmin`
- **Password:** `superadmin123`

## Troubleshooting

### Port Already in Use

```powershell
# Kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID_NUMBER> /F

# Kill process on port 5173
netstat -ano | findstr :5173
taskkill /PID <PID_NUMBER> /F
```

### Database Connection Error

```powershell
# Verify PostgreSQL is running
Get-Service postgresql*

# Test connection
psql -h localhost -U hospital_admin -d hospital_management
```

### Python Virtual Environment Issues

```powershell
# If activation fails
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Then retry activation
.\venv\Scripts\Activate.ps1
```

### Node Modules Issues

```powershell
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## Quick Commands Reference

```powershell
# Start everything
cd d:\HMS\v1
.\start-all.ps1

# Check backend health
curl http://localhost:8000/api/v1/health

# View backend logs (if running as service)
Get-Content backend\logs\app.log -Tail 50 -Wait

# Database backup
pg_dump -U hospital_admin hospital_management > backup_$(Get-Date -Format 'yyyyMMdd_HHmmss').sql
```

## Next Steps

1. ✅ Login with default credentials
2. ✅ Change default passwords (User Management)
3. ✅ Configure hospital details (Settings)
4. ✅ Create staff accounts (Staff Directory)
5. ✅ Start managing patients

---

**🎉 You're all set! Happy coding!**
