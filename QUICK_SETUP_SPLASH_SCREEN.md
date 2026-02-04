# Quick Setup Guide - Database Loading Screen

## What Was Changed?

### Backend (`backend/index.js`)
✅ Added database connection tracking  
✅ Added `/api/v1/ready` endpoint for frontend to poll  
✅ Automatic retry mechanism for DB connection  
✅ Logs connection status to console

### Frontend
✅ Created `StartupSplash.jsx` component  
✅ Updated `main.jsx` to wrap app with splash screen  
✅ Polls backend every 2 seconds until ready  

---

## How It Works

1. **User loads website** → Sees professional loading splash screen
2. **Frontend polls** → Checks `/api/v1/ready` every 2 seconds
3. **Backend connects** → Database connection happens (0-90 seconds)
4. **Frontend detects ready** → Dismisses splash, loads app
5. **App fully interactive** → User can start booking flights

---

## Testing in Development

### Test 1: Check Endpoints
```bash
# In terminal, test the ready endpoint
curl http://localhost:5000/api/v1/ready

# Should return:
# {
#   "success": true,
#   "message": "System is ready",
#   "dbConnected": true
# }
```

### Test 2: Simulate Slow Startup
Edit `backend/index.js` line with `initializeDatabase()`:
```javascript
// Add this to test slow startup
const initializeDatabase = async () => {
  // Simulate 10 second delay
  await new Promise(resolve => setTimeout(resolve, 10000));
  // ... rest of code
}
```

### Test 3: Check Frontend
1. Start backend: `npm run dev` (in backend folder)
2. Start frontend: `npm run dev` (in frontend folder)
3. Open http://localhost:5173
4. Should see splash screen for few seconds
5. Then app loads normally

---

## Deployment Configuration

### Environment Variables Required

**.env (Backend)**
```
DATABASE_HOST=your-database-host
DATABASE_USER=your-database-user
DATABASE_PASSWORD=your-database-password
DATABASE_NAME=your-database-name
FRONTEND_URL=https://your-frontend-url.com
NODE_ENV=production
PORT=5000
```

**.env (Frontend)**
```
VITE_BACKEND_URL=https://your-backend-url.com
```

### Important Notes

1. **CORS Enabled**: Backend accepts requests from FRONTEND_URL
2. **Rate Limiting**: `/api/v1/ready` is exempt from rate limiting
3. **Max Wait**: 2 minutes (120,000ms) - can be customized
4. **Polling**: Every 2 seconds - can be customized

---

## Customization

### Change Maximum Wait Time (default: 2 minutes)
**File**: `frontend/src/main.jsx`
```jsx
// Change this value (in milliseconds)
<StartupSplash maxWaitTime={180000}> {/* 3 minutes */}
```

### Change Splash Screen Colors
**File**: `frontend/src/components/StartupSplash.jsx`

Find this line:
```jsx
<div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
```

Change colors:
- `from-slate-900` → `from-blue-900`
- `to-slate-800` → `to-blue-700`

### Change Polling Interval
**File**: `frontend/src/components/StartupSplash.jsx`

Find this line:
```javascript
pollInterval = setInterval(checkBackendReady, 2000); // 2 seconds
```

Change to:
```javascript
pollInterval = setInterval(checkBackendReady, 3000); // 3 seconds
```

---

## Troubleshooting

### ❌ Splash screen never disappears
**Solution**: Check backend logs for database connection errors
```bash
# Look for:
# ✅ Database connected successfully

# If you see:
# ❌ Database connection failed: ...
# The database isn't reachable
```

### ❌ Console shows CORS error
**Solution**: Verify FRONTEND_URL in backend `.env` matches your frontend URL
```
# If frontend is at: https://mysite.com
# Then backend .env needs: FRONTEND_URL=https://mysite.com
```

### ❌ "Backend is taking too long" error appears
**Solution**: Database takes >2 minutes to connect. Options:
1. Click "Retry" button
2. Increase `maxWaitTime` to 180000 (3 minutes)
3. Check why database is slow

### ❌ Cannot reach `/api/v1/ready` endpoint
**Solution**: Check:
1. Backend is running
2. VITE_BACKEND_URL in frontend `.env` is correct
3. Firewall allows connection to backend port
4. CORS is configured correctly

---

## Files Modified

- **Backend**:
  - `backend/index.js` - Added DB tracking and `/api/v1/ready` endpoint

- **Frontend**:
  - `frontend/src/components/StartupSplash.jsx` - NEW component
  - `frontend/src/main.jsx` - Wrapped app with StartupSplash

---

## What Happens On Different Scenarios

### Cold Start (First deployment)
```
T+0s:  Website loads, splash shows
T+0s:  Backend starts, attempts DB connection
T+30s: Database connects
T+31s: Frontend detects ready, dismisses splash
T+32s: App fully loaded
```

### Warm Start (Next deployment)
```
T+0s:  Website loads, splash shows
T+2s:  Backend already connected
T+2s:  Frontend detects ready
T+3s:  App fully loaded
```

### Database Down
```
T+0s:   Website loads, splash shows
T+30s:  Shows "Waiting for database..."
T+60s:  Still waiting
T+120s: Shows "Backend taking too long" with retry button
T+User clicks Retry
T+If DB is up: App loads
```

---

## Monitoring

### Check Server Status
```bash
# See if backend is running and ready
curl http://your-backend-url/health
# Returns:
# {
#   "success": true,
#   "dbConnected": true,
#   "message": "Server is running"
# }
```

### Check Database Readiness
```bash
# See if database specifically is ready
curl http://your-backend-url/api/v1/ready
# Returns status code 200 if ready, 503 if still loading
```

---

## Performance Impact

- **Backend**: Negligible - one DB connection test on startup
- **Frontend**: ~60 requests max to `/api/v1/ready` (2 minutes ÷ 2 second interval)
- **Network**: ~5-10KB total bandwidth for all splash checks
- **Startup**: Adds 0-90 seconds visible wait (but shows loading, not errors)

---

## Next Steps

1. ✅ Review the code changes in `backend/index.js` and `frontend/src/main.jsx`
2. ✅ Test locally with `npm run dev` in both folders
3. ✅ Configure `.env` files with correct credentials
4. ✅ Deploy to production
5. ✅ Monitor first few minutes for database connection
6. ✅ Users see professional splash screen instead of errors

---

**Questions?** Check `DATABASE_CONNECTION_LOADING.md` for detailed documentation.

