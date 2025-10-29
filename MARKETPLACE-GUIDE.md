# 🏪 Guía para Publicar en VS Code Marketplace

## 📋 **Pasos para Publicar Chrome Console MCP**

### 1. **Crear Publisher Account**

1. Ve a: https://marketplace.visualstudio.com/manage
2. **Inicia sesión** con tu cuenta Microsoft/GitHub
3. **Crea un Publisher** con:
   - **Publisher ID**: `consolemcp` (ya lo tienes en package.json)
   - **Display Name**: "Chrome Console MCP"
   - **Description**: "Developer tools for Chrome console debugging"

### 2. **Generar Personal Access Token (PAT)**

1. Ve a: https://dev.azure.com/
2. **User Settings** → **Personal access tokens**
3. **New Token** con:
   - **Name**: "VSCode Extension Publishing"
   - **Organization**: All accessible organizations
   - **Scopes**: **Marketplace** → **Manage**
4. **Copia el token** (solo se muestra una vez)

### 3. **Configurar vsce con tu Token**

```bash
# Desde tu proyecto
npx vsce login consolemcp
# Pega tu Personal Access Token cuando lo pida
```

### 4. **Verificar Package.json**

Tu extensión ya tiene la configuración correcta:
```json
{
  "name": "chrome-console-mcp-extension",
  "displayName": "Chrome Console MCP",
  "publisher": "consolemcp",
  "version": "1.0.0",
  "repository": {
    "type": "git",
    "url": "https://github.com/ignaciosua/consolemcp.git"
  }
}
```

### 5. **Publicar la Extensión**

```bash
# Desde vscode-extension/
cd vscode-extension
npx vsce publish
```

---

## 🔧 **Preparación Adicional**

### Mejorar el README de la Extensión

Crear un README atractivo para el marketplace: