# MailForge — Complete Local Setup Guide

## 📋 Prerequisites Checklist

| # | What | Download | Verify Command |
|---|------|----------|----------------|
| 1 | **Java JDK 11+** | [AdoptOpenJDK](https://adoptium.net/) | `java -version` |
| 2 | **Apache Maven 3.6+** | [maven.apache.org](https://maven.apache.org/) | `mvn -version` |
| 3 | **MySQL Server 5.7+ / 8.0+** | [dev.mysql.com](https://dev.mysql.com/downloads/) | `mysql --version` |
| 4 | **Git** (optional) | [git-scm.com](https://git-scm.com/) | `git --version` |

> **Note:** If you already use **XAMPP** or **WAMP**, MySQL is included — just start it from their control panel.

---

## 🔧 STEP 1: Start MySQL Server

### Option A — If you have standalone MySQL installed:
```bash
# Windows — start MySQL service
net start mysql

# Or start from Services (services.msc → MySQL → Start)
```

### Option B — If you use XAMPP:
1. Open **XAMPP Control Panel**
2. Click **Start** next to **MySQL**
3. It should show port **3306** as running

### Option C — If you use WAMP:
1. Open **WampServer**
2. Click the icon → **Start All Services**

### Verify MySQL is running:
```bash
mysql -u root -p
```
Enter your password. If you see `mysql>` prompt, it's working.

---

## 🗄️ STEP 2: Create the Database

Once inside the `mysql>` prompt, run:

```sql
CREATE DATABASE IF NOT EXISTS mailforge
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Then exit:
```sql
exit;
```

> **Note:** The `email_template` table is auto-created by Hibernate when the app starts. No need to create it manually.

---

## 🔑 STEP 3: Configure Database Credentials

Open the file:
```
d:\Inventrik 2.0\Project 2\Temp\Email Editor\backend\src\main\resources\application.yml
```

Update these lines to match YOUR MySQL credentials:

```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/mailforge?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true
    username: root          # ← YOUR MySQL username
    password: root          # ← YOUR MySQL password (change if different)
```

**Common passwords:**
- XAMPP default: `` (empty, no password)
- WAMP default: `` (empty)
- Standalone MySQL: whatever you set during installation

If your password is **empty**, change the line to:
```yaml
    password: ""
```

---

## 🏗️ STEP 4: Compile the Project

Open **Command Prompt** or **PowerShell** and run:

```bash
cd "d:\Inventrik 2.0\Project 2\Temp\Email Editor\backend"

mvn clean compile
```

**Expected output:**
```
[INFO] Building MailForge Email Editor 1.0.0
[INFO] BUILD SUCCESS
[INFO] Total time: 2-5 s
```

If you see **BUILD FAILURE**, check:
- Is Java installed? → `java -version`
- Is Maven installed? → `mvn -version`
- Are you in the `backend` folder?

---

## 🚀 STEP 5: Run the Application

### Option A — Command Line (Recommended for testing)

```bash
cd "d:\Inventrik 2.0\Project 2\Temp\Email Editor\backend"

mvn spring-boot:run
```

**Expected output:**
```
  .   ____          _
 /\\ / ___'_ __ _ _(_)_ __
( ( )\___ | '_ | '_| | '_ \
 \\/  ___)| |_)| | | | | ||)| )
  '  |____| .__|_| |_|_| |_\__, | /
 =========|_|==============|___/=/ :: Spring Boot ::
 
Started EmailEditorApplication in 3.XXX seconds
```

⚠️ **Keep this terminal OPEN** — closing it stops the server.

### Option B — STS (Spring Tool Suite)

1. Open STS → **File → Import → Maven → Existing Maven Projects**
2. Browse to: `d:\Inventrik 2.0\Project 2\Temp\Email Editor\backend`
3. Click **Finish** and wait for dependencies to download
4. Find `EmailEditorApplication.java` in:
   `src/main/java → com.inventrik.common.util.email`
5. **Right-click → Run As → Spring Boot App**

### Option C — IntelliJ IDEA

1. **File → Open** → Select the `backend` folder
2. Wait for Maven to index
3. Find `EmailEditorApplication.java`
4. Click the green ▶️ play button next to the `main` method

---

## 🌐 STEP 6: Open in Browser

Once you see "Started EmailEditorApplication", open your browser and go to:

```
http://localhost:8080/emaileditor
```

You should see the **MailForge drag-and-drop email editor** with:
- Left panel: Block palette (Header, Hero, Text, Button, etc.)
- Center: Email canvas
- Right panel: Properties inspector

---

## ✅ STEP 7: Verify Everything Works

### Test 1 — Editor Page
```
http://localhost:8080/emaileditor
```
→ Should show the editor UI

### Test 2 — API List Templates
Open in browser or run:
```bash
curl http://localhost:8080/api/templates?tenantId=1
```
→ Should return: `{"templates":[]}`

### Test 3 — Save a Template via API
```bash
curl -X POST "http://localhost:8080/api/templates?tenantId=1" -H "Content-Type: application/json" -d "{\"name\":\"Test Email\",\"subject\":\"Hello World\",\"body\":\"<h1>Hello!</h1>\",\"type\":\"TRANSACTIONAL\"}"
```
→ Should return: `{"success":true,"id":1,"tenantId":1,"updatedAt":...}`

### Test 4 — Fetch the Saved Template
```bash
curl http://localhost:8080/api/templates/1?tenantId=1
```
→ Should return the full template with body

### Test 5 — Check Database
```bash
mysql -u root -p -e "SELECT id, tenant_id, name, status FROM mailforge.email_template;"
```
→ Should show your saved template

---

## 🛑 How to Stop the Server

### If running from terminal:
Press **Ctrl + C** in the terminal where `mvn spring-boot:run` is running.

### If running from STS:
Click the red ■ stop button in the Console tab.

---

## ⚠️ Troubleshooting

### Error: "Communications link failure"
```
Cause: MySQL is not running on localhost:3306
Fix:   Start MySQL first (see Step 1)
```

### Error: "Access denied for user 'root'"
```
Cause: Wrong password in application.yml
Fix:   Update password in src/main/resources/application.yml
```

### Error: "Port 8080 already in use"
```
Cause: Another app is using port 8080
Fix:   Change port in application.yml:
       server:
         port: 9090
       Then access at http://localhost:9090/emaileditor
```

### Error: "BUILD FAILURE" on compile
```
Cause: Missing Java or Maven
Fix:   Run 'java -version' and 'mvn -version' to verify installation
```

### JSP shows as plain text / 404
```
Cause: Running as JAR instead of WAR
Fix:   Always use 'mvn spring-boot:run' or Run As → Spring Boot App
       Do NOT use 'java -jar'
```

---

## 📁 Project Structure Reference

```
backend/
├── pom.xml                                          ← Maven config
├── HOW_TO_RUN_IN_STS.md                             ← STS-specific guide
│
├── src/main/java/com/inventrik/common/util/email/
│   ├── EmailEditorApplication.java                  ← Main entry point
│   ├── config/WebConfig.java                        ← CORS + static resources
│   ├── controller/
│   │   ├── IndexEmailTemplateController.java        ← Serves editor.jsp
│   │   └── TemplateController.java                  ← REST API
│   ├── model/
│   │   ├── EmailTemplate.java                       ← JPA entity
│   │   └── EmailTemplatePK.java                     ← Composite PK (id+tenantId)
│   ├── repository/EmailTemplateRepository.java      ← Data access
│   └── service/EmailTemplateService.java            ← Business logic
│
├── src/main/resources/
│   ├── application.yml                              ← Configuration
│   └── com/.../email/template/default.json          ← Default template
│
└── src/main/webapp/
    ├── WEB-INF/views/emaileditor/editor.jsp         ← Editor UI page
    └── resources/
        ├── css/styles.css                           ← Stylesheet
        └── js/
            ├── editor.js                            ← Editor engine
            └── editor-ui.js                         ← Inspector + HTML gen
```

---

## 🔗 Quick Reference URLs

| URL | What |
|-----|------|
| `http://localhost:8080/` | Redirects to editor |
| `http://localhost:8080/emaileditor` | **Email Editor UI** |
| `http://localhost:8080/api/templates?tenantId=1` | List templates |
| `http://localhost:8080/api/templates/1?tenantId=1` | Get template #1 |

---

## 📝 Quick Start (TL;DR)

```bash
# 1. Make sure MySQL is running on port 3306

# 2. Create database
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS mailforge;"

# 3. Update password in application.yml if needed

# 4. Compile & Run
cd "d:\Inventrik 2.0\Project 2\Temp\Email Editor\backend"
mvn clean compile
mvn spring-boot:run

# 5. Open browser
# http://localhost:8080/emaileditor
```

**You're all set! 🚀**
