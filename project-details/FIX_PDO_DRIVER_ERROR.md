# Fix "could not find driver" Error - Complete Guide

## Step 1: Check Current Status

1. **Make sure your PHP server is running:**
   ```bash
   php -S localhost:8000
   ```

2. **Open in browser:**
   - `http://localhost:8000/info.php` - Full PHP configuration
   - `http://localhost:8000/check-pdo.php` - PDO-specific diagnostic

3. **In `info.php`, search for:**
   - **"Loaded Configuration File"** - Note the path (e.g., `C:\Users\oa718\php-8.5.0-Win32-vs17-x64\php.ini`)
   - **"PDO"** - Check if `pdo_mysql` is listed

---

## Step 2: Enable PDO MySQL Extension

### Option A: Automatic Fix (Recommended) ⚡

**Windows Batch File:**
1. Double-click `enable_pdo.bat` in your project folder
2. It will automatically:
   - Create `php.ini` if it doesn't exist
   - Enable `pdo_mysql` extension
   - Enable `mysqli` extension

**PowerShell Script:**
```powershell
powershell -ExecutionPolicy Bypass -File enable-pdo.ps1
```

### Option B: Manual Fix 🔧

1. **Navigate to your PHP folder:**
   ```
   C:\Users\oa718\php-8.5.0-Win32-vs17-x64
   ```

2. **Create php.ini if it doesn't exist:**
   - Look for `php.ini-development` or `php.ini-production`
   - Copy it and rename to `php.ini`

3. **Edit php.ini:**
   - Open `php.ini` in Notepad++ or any text editor
   - Press `Ctrl+F` to search for: `extension=pdo_mysql`
   - Find these lines (around line 900-950):
     ```ini
     ;extension=pdo_mysql
     ;extension=mysqli
     ```
   - **Remove the semicolon (;) at the beginning:**
     ```ini
     extension=pdo_mysql
     extension=mysqli
     ```

4. **Save the file**

---

## Step 3: Restart PHP Server

1. **Stop current server:**
   - Press `Ctrl+C` in the terminal where PHP is running

2. **Start server again:**
   ```bash
   php -S localhost:8000
   ```

---

## Step 4: Verify Fix

### Method 1: Check via Browser
1. Open: `http://localhost:8000/check-pdo.php`
2. You should see:
   - ✅ PDO Extension: **PDO is loaded**
   - ✅ PDO MySQL Driver: **pdo_mysql is loaded**

### Method 2: Check via Command Line
```bash
php -m | findstr pdo
```

You should see:
```
pdo_mysql
PDO
```

### Method 3: Test Database Connection
1. Open: `http://localhost:8000/install.php`
2. Click "Install Database"
3. Should connect successfully without "could not find driver" error

---

## Step 5: If Still Not Working

### Issue: php.ini Not Being Used

**Check which php.ini is loaded:**
1. Open `http://localhost:8000/info.php`
2. Search for "Loaded Configuration File"
3. If it says "(none)", PHP isn't finding php.ini

**Solution:**
- Make sure `php.ini` exists in your PHP folder
- Check the exact path shown in `info.php`
- Edit that specific file

### Issue: Extension DLL Missing

**Check extension directory:**
1. In `info.php`, search for "extension_dir"
2. Note the path (e.g., `C:\Users\oa718\php-8.5.0-Win32-vs17-x64\ext`)

**Verify files exist:**
- `php_pdo_mysql.dll` should be in the `ext` folder
- If missing, you may need to reinstall PHP

### Issue: Wrong PHP Version

**Check PHP version:**
```bash
php -v
```

**If using XAMPP/WAMP:**
- Make sure you're using the PHP that comes with XAMPP/WAMP
- Don't mix different PHP installations

---

## Quick Reference

### Files Created:
- ✅ `info.php` - Full PHP configuration info
- ✅ `check-pdo.php` - PDO diagnostic tool
- ✅ `enable_pdo.bat` - Automatic fix script
- ✅ `enable-pdo.ps1` - PowerShell fix script

### What to Check:
1. ✅ `php.ini` exists in PHP folder
2. ✅ `extension=pdo_mysql` is uncommented (no semicolon)
3. ✅ `php_pdo_mysql.dll` exists in `ext` folder
4. ✅ PHP server restarted after changes
5. ✅ Correct php.ini is being loaded (check `info.php`)

---

## Alternative: Use XAMPP (Easiest Setup)

If you continue having issues, XAMPP includes everything pre-configured:

1. **Download XAMPP:** https://www.apachefriends.org/download.html
2. **Install XAMPP**
3. **Copy project to:** `C:\xampp\htdocs\flightSystem`
4. **Start Apache and MySQL** from XAMPP Control Panel
5. **Access:** `http://localhost/flightSystem/install.php`

XAMPP comes with PDO MySQL already enabled!

---

## Test Your Fix

After enabling PDO, test the database connection:

```bash
# Test via install page
http://localhost:8000/install.php

# Or test API endpoint
POST http://localhost:8000/api/auth/login.php
```

If you see "could not find driver" error, the PDO extension is still not enabled.

---

## Summary

**The Error:** `could not find driver`
**The Cause:** PDO MySQL extension not enabled in php.ini
**The Fix:** Uncomment `extension=pdo_mysql` in php.ini and restart server
**The Verification:** Check `check-pdo.php` or run `php -m | findstr pdo`

---

## Still Need Help?

1. Run `check-pdo.php` and share the output
2. Check `info.php` and note:
   - Loaded Configuration File path
   - Whether PDO is listed in extensions
3. Share the error message you're seeing

