# 📦 Guía Completa de Instalación - OpenBot v3.0

Instrucciones paso a paso para instalar y ejecutar OpenBot.

---

## 📋 Requisitos Previos

### Sistema Operativo
- Windows 10/11
- macOS 10.15+
- Linux (Ubuntu, Debian, CentOS, etc.)

### Software Requerido
- **Node.js**: versión 18.0.0 o superior
  - [Descargar Node.js](https://nodejs.org/)
- **npm**: generalmente incluido con Node.js
- **Git**: para clonar el proyecto (opcional)

### Verificar Instalación

```bash
# Verificar Node.js
node --version
# Debe mostrar: v18.x.x o superior

# Verificar npm
npm --version
# Debe mostrar: 8.x.x o superior
```

---

## 🚀 Instalación Paso a Paso

### **PASO 1: Obtener el Código**

#### Opción A: Usando Git (Recomendado)

```bash
git clone https://github.com/OpenGitCode/OpenBot.git
cd OpenBot
```

#### Opción B: Descargar ZIP

1. Ve a: https://github.com/OpenGitCode/OpenBot
2. Click en **Code** → **Download ZIP**
3. Descomprime la carpeta
4. Abre terminal en la carpeta descomprimida

### **PASO 2: Instalar Dependencias**

```bash
# Windows, macOS, Linux
npm install
```

Esto descargará e instalará todas las librerías necesarias.

**Tiempo estimado**: 3-5 minutos

### **PASO 3: Configurar Variables de Entorno**

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar con tu editor favorito
# Windows: notepad .env
# macOS: nano .env
# Linux: nano .env
```

**En el archivo `.env`, actualiza esto:**

```env
# Tu número de WhatsApp completo
# Formato: CÓDIGO_PAÍS + NÚMERO (sin + o -)
# Ejemplo para Argentina: 5491234567890@c.us
# Ejemplo para España: 34912345678@c.us
# Ejemplo para México: 5255123456789@c.us

OWNER_ID=5491234567890@c.us
```

**¿Cómo obtener tu número?**

1. Abre WhatsApp
2. Ve a tu perfil
3. Mira tu número (ejemplo: +54 9 1234-567890)
4. Quita el `+`, espacios y guiones: `5491234567890`
5. Agrega tu código de país si no lo tiene

### **PASO 4: Ejecutar el Bot**

#### Opción A: Modo Desarrollo (Con recarga automática)

```bash
npm run dev
```

#### Opción B: Modo Producción

```bash
npm start
```

### **PASO 5: Autenticar con WhatsApp**

Cuando ejecutes el bot, verás esto:

```
🚀 Iniciando OpenBot v3.0...
✅ Base de datos inicializada
✅ Panel web iniciado
📱 Escanea este código QR con WhatsApp:

████████████████████
████████████████████
████████████████████
████████████████████
```

**Pasos de autenticación:**

1. **Abre WhatsApp en tu celular**
2. **Ve a Configuración**
3. **Dispositivos vinculados** (o "Dispositivos conectados")
4. **Vincular dispositivo**
5. **Usa tu cámara para escanear el código QR** que muestra la terminal
6. **Espera a que se conecte** (15-30 segundos)

Cuando veas esto, ¡estás listo!

```
✅ OpenBot v3.0 está listo!
🎯 Cuenta: +54 9 1234-567890
🔗 Panel web: http://localhost:3000
```

---

## 🌐 Acceder al Panel Web

Una vez corriendo, puedes acceder al panel web:

```
Abre tu navegador: http://localhost:3000
```

Verás:
- 📊 Estadísticas en tiempo real
- 🏆 Leaderboard
- 💰 Balance total de usuarios
- 📈 Gráficas

---

## ⚙️ Configuración Avanzada

### Variables de Entorno Disponibles

```env
# WHATSAPP
BOT_NAME=OpenBot                # Nombre del bot
BOT_VERSION=3.0.0               # Versión
BOT_PREFIX=!                    # Prefijo de comandos
OWNER_ID=...                    # Tu número

# SERVIDOR WEB
PORT=3000                       # Puerto (cambiar si está ocupado)
NODE_ENV=production             # production o development

# BASE DE DATOS
DB_PATH=./data                  # Ubicación de BD

# DEBUG
DEBUG=false                     # true para más logs

# ECONOMÍA
DAILY_REWARD=1000               # Recompensa diaria
WORK_COOLDOWN=300               # 5 minutos
CRIME_COOLDOWN=600              # 10 minutos
MINING_COOLDOWN=900             # 15 minutos
TRANSFER_TAX=0.05               # 5% de impuesto

# LÍMITES
MAX_BET=100000                  # Apuesta máxima
MAX_LEADERBOARD=1000            # Usuarios en ranking
```

---

## 🔧 Troubleshooting

### ❌ Error: "No se puede conectar a WhatsApp"

**Solución:**
```bash
# 1. Cierra todos los navegadores con WhatsApp Web
# 2. Detén el bot (Ctrl+C)
# 3. Elimina la carpeta de sesión
rm -rf .wwebjs_auth
# 4. Reinicia
npm start
```

### ❌ Error: "Port 3000 is already in use"

**Solución:**
```bash
# Cambiar puerto en .env
PORT=3001

# O matar proceso usando el puerto
# Linux/macOS:
lsof -ti:3000 | xargs kill -9

# Windows:
netstat -ano | findstr :3000
taskkill /PID XXXX /F
```

### ❌ Error: "Node Modules not found"

**Solución:**
```bash
# Reinstalar dependencias
rm -rf node_modules
npm cache clean --force
npm install
```

### ❌ "QR no aparece"

**Solución:**
```bash
# Instalar Chromium/Chrome
# Windows: Se instala automáticamente
# macOS: brew install chromium
# Linux: sudo apt-get install chromium-browser

# Luego ejecutar:
npm start
```

### ❌ "Error: OWNER_ID no válido"

**Solución:**
- Verifica que tu número esté en formato correcto
- Debe incluir código de país
- No debe tener `+`, espacios ni guiones
- Ejemplo correcto: `5491234567890@c.us`

---

## 📱 Probar el Bot

### Enviar primer mensaje

1. **Abre una conversación personal en WhatsApp**
2. **Escribe**: `!help`
3. **Envía el mensaje**
4. **Deberías recibir la lista de comandos**

### Primeros comandos

```
!help           # Ver todos los comandos
!ping           # Verificar que funciona
!profile        # Ver tu perfil
!daily          # Recompensa diaria
!balance        # Tu balance
!leaderboard    # Top 10 usuarios
```

---

## 🐛 Logs y Debugging

### Ver logs en tiempo real

Cuando ejecutas el bot, verás logs como:

```
✅ OpenBot v3.0 está listo!
🎯 Cuenta: Tu Nombre
📌 Versión: 3.0.0
🎮 7 Juegos disponibles
👤 Creador: OpenGit
```

### Habilitar modo debug

En `.env`:
```env
DEBUG=true
```

Esto mostrará logs más detallados.

---

## 📝 Archivos Generados Automáticamente

El bot crea estos archivos automaticamente:

```
OpenBot/
├── data/
│   └── openbot.db           # Base de datos SQLite
├── logs/
│   └── openbot.log          # Archivo de logs
└── .wwebjs_auth/
    └── ...                  # Archivos de sesión WhatsApp
```

---

## 🔒 Seguridad

### ⚠️ Importantes

1. **No compartas tu archivo `.env`** (contiene datos sensibles)
2. **No publicar `.wwebjs_auth`** en GitHub (sesión personal)
3. **Mantener contraseñas seguras** si integras con BD externa
4. **Usar números personales**, no comerciales

### .gitignore

El proyecto incluye `.gitignore` que protege:
- `.env` (variables sensibles)
- `.wwebjs_auth/` (sesión)
- `data/` (base de datos local)
- `logs/` (historial)

---

## 🚀 Ejecutar en Servidor

### Usando PM2 (Recomendado para producción)

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Ejecutar bot con PM2
pm2 start index.js --name "OpenBot"

# Ver estado
pm2 status

# Ver logs
pm2 logs OpenBot

# Reiniciar
pm2 restart OpenBot

# Detener
pm2 stop OpenBot
```

### Usando Screen (Alternativa simple)

```bash
# Crear sesión
screen -S openbot

# Ejecutar
npm start

# Desconectar: Ctrl+A luego D
# Reconectar: screen -r openbot
# Terminar: screen -S openbot -X quit
```

---

## 🐳 Docker (Avanzado)

Crear archivo `Dockerfile`:

```dockerfile
FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

CMD ["npm", "start"]
```

Construir y ejecutar:

```bash
docker build -t openbot .
docker run -d --name openbot openbot
```

---

## 📞 Obtener Ayuda

Si algo falla:

1. **Lee los logs** (mira los mensajes de error)
2. **Verifica OWNER_ID** (problema más común)
3. **Comprueba Node.js** (`node --version`)
4. **Reinstala dependencias** (`npm install`)
5. **Abre issue** en GitHub

---

## ✅ Lista de Verificación Final

- [ ] Node.js >=18.0.0 instalado
- [ ] npm instalado correctamente
- [ ] Código descargado/clonado
- [ ] `npm install` completado
- [ ] `.env` configurado con tu OWNER_ID
- [ ] Puerto 3000 disponible
- [ ] Bot se ejecuta sin errores
- [ ] QR aparece en terminal
- [ ] QR escaneado correctamente
- [ ] Mensaje `!help` funciona
- [ ] Panel web accesible en localhost:3000

---

**¡Listo! 🎉 OpenBot debería estar funcionando.**

Para más ayuda, ver `README.md` o `TROUBLESHOOTING.md`

