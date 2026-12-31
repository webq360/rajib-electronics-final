# ⚡ Quick Fix Checklist - Admin Panel 404 Issues

## 🔥 অবিলম্বে করার কাজ

### Step 1: Backend Server Restart
```bash
# Terminal 1: Backend
cd backend
npm run dev
```
**Wait for:** `Server running on http://localhost:5000`

### Step 2: Admin Panel Hard Restart
```bash
# Terminal 2: Admin
cd admin

# Clear all caches
Remove-Item -Recurse -Force .next
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json

# Reinstall
npm install

# Start fresh
npm run dev
```

### Step 3: Browser Cache Clear
1. Open Admin Panel: http://localhost:3000
2. Press **F12** (DevTools)
3. Go to **Application** tab
4. Click **Local Storage**
5. Delete all entries
6. Press **Ctrl+Shift+R** (Hard Refresh)

### Step 4: Verify
- ✅ Admin login page loads
- ✅ No 404 errors in console
- ✅ Login attempt succeeds

---

## 🐛 যদি সমস্যা থেকে যায়

### Issue: "Still getting 404 errors"

**Solution:**
```bash
# 1. Check Backend is running
curl http://localhost:5000/api/v1/products

# 2. Check .env file
cat admin/.env

# Expected output:
# NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
```

### Issue: "Login page doesn't load"

**Solution:**
```bash
# Kill port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Restart admin panel
cd admin
npm run dev
```

### Issue: "Getting HTML instead of JSON"

**Solution:**
```bash
# Check if API_BASE is undefined
# Open DevTools Console
# Type: console.log(process.env.NEXT_PUBLIC_API_BASE_URL)

# If undefined, rebuild:
cd admin
npm run build
npm run start
```

---

## 📋 Verification Commands

```bash
# 1. Backend API alive?
curl http://localhost:5000/api/v1/health

# 2. Can connect to MongoDB?
mongosh --eval "db.adminCommand('ping')"

# 3. Check processes running
Get-Process node

# 4. Check ports
netstat -ano | findstr :5000
netstat -ano | findstr :3000
netstat -ano | findstr :3001
```

---

## 🎯 Final Check

| Component | Status | URL |
|-----------|--------|-----|
| Backend API | ✅ Running | http://localhost:5000 |
| Admin Panel | ✅ Running | http://localhost:3000 |
| MongoDB | ✅ Running | localhost:27017 |
| Login Works | ✅ Yes | Proceed to dashboard |

---

**Everything should work now! 🚀**
