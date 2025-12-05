# Fix "could not find driver" Error

## Quick Fix (Choose ONE option):

### Option 1: Enable PDO MySQL Extension (Recommended)

1. **Navigate to your PHP folder:**
   ```
   C:\Users\oa718\php-8.5.0-Win32-vs17-x64
   ```

2. **Find and copy the php.ini file:**
   - Look for `php.ini-development` or `php.ini-production`
   - Copy it and rename to `php.ini`

3. **Edit php.ini:**
   - Open `php.ini` in a text editor
   - Find these lines (around line 900-950):
     ```
     ;extension=pdo_mysql
     ;extension=mysqli
     ```
   - Remove the semicolon (;) to enable them:
     ```
     extension=pdo_mysql
     extension=mysqli
     ```

4. **Save and restart PHP server:**
   - Stop the current server (Ctrl+C in terminal)
   - Run: `php -S localhost:8000`

### Option 2: Use XAMPP (Easiest)

1. **Download XAMPP:** https://www.apachefriends.org/download.html
2. **Install XAMPP**
3. **Copy your project to:** `C:\xampp\htdocs\flightSystem`
4. **Start Apache and MySQL** from XAMPP Control Panel
5. **Access:** http://localhost/flightSystem/install.php

### Option 3: Quick Script (Run the batch file)

1. **Run the batch file I created:**
   - Double-click `enable_pdo.bat` in your project folder
   - It will automatically enable PDO extensions

2. **Restart PHP server**

## Verify Installation

After enabling PDO, run this command to verify:
```bash
php -m | findstr pdo
```

You should see:
```
pdo_mysql
PDO
```

## Still Having Issues?

If you still get errors, you might need to install MySQL:
1. Download MySQL: https://dev.mysql.com/downloads/installer/
2. Or use XAMPP which includes MySQL

## Alternative: Use SQLite (No MySQL needed)

If you want a simpler setup without MySQL, I can create a SQLite version that works immediately without any configuration.
