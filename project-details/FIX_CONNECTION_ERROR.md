# Fix ECONNREFUSED 127.0.0.1:80 Error

## Problem
The error `ECONNREFUSED 127.0.0.1:80` means something is trying to connect to port 80, but no server is running on that port.

## Solutions

### Solution 1: Start PHP Server on Port 8000 (Recommended)

The project is configured to use port 8000, not port 80. Start the server:

```bash
# Navigate to project directory
cd C:\Users\oa718\OneDrive\Desktop\web\flightSystem

# Start PHP server on port 8000
php -S localhost:8000
```

Then access your application at: `http://localhost:8000`

---

### Solution 2: Use Port 80 (Requires Admin Rights)

If you need to use port 80, you'll need administrator privileges:

**Option A: Run as Administrator**
1. Open PowerShell/Command Prompt as Administrator
2. Run: `php -S localhost:80`

**Option B: Use XAMPP/WAMP**
- Install XAMPP or WAMP
- Start Apache service (runs on port 80 by default)
- Place your project in `htdocs` folder

---

### Solution 3: Check What's Trying to Connect to Port 80

The error might be coming from:
1. **Postman** - Check your API base URL in Postman environment
2. **Browser Extension** - Disable extensions temporarily
3. **Code** - Check if any JavaScript is hardcoded to use port 80

---

### Solution 4: Update Postman Configuration

If you're testing APIs in Postman:

1. Open Postman
2. Go to Environments
3. Update `base_url` variable:
   - Change from: `http://localhost/api` (defaults to port 80)
   - Change to: `http://localhost:8000/api`

---

### Solution 5: Check for Running Servers

Check what ports are in use:

```powershell
# Check port 80
netstat -ano | findstr :80

# Check port 8000
netstat -ano | findstr :8000

# Check all listening ports
netstat -ano | findstr LISTENING
```

---

## Quick Fix Steps

1. **Stop any existing servers** (Ctrl+C in terminal)

2. **Start PHP server on port 8000:**
   ```bash
   php -S localhost:8000
   ```

3. **Verify server is running:**
   - Open browser: `http://localhost:8000`
   - You should see your application

4. **If using Postman:**
   - Update base URL to: `http://localhost:8000/api`
   - Test endpoints

---

## Common Issues

### Issue: "Port 8000 already in use"
**Solution:** Kill the process using port 8000:
```powershell
# Find process ID
netstat -ano | findstr :8000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Issue: "PHP not found"
**Solution:** 
- Make sure PHP is installed and in PATH
- Or use full path: `C:\xampp\php\php.exe -S localhost:8000`

### Issue: Still getting port 80 errors
**Solution:**
- Check browser console for any hardcoded URLs
- Check Postman environment variables
- Restart your IDE/editor

---

## Current Project Configuration

- **Default Port:** 8000
- **Base URL:** `http://localhost:8000`
- **API Base:** `http://localhost:8000/api`

---

## Test Your Setup

1. Start server: `php -S localhost:8000`
2. Open browser: `http://localhost:8000`
3. Should see: SkyWing landing page ✅

If you see the page, your server is working correctly!


