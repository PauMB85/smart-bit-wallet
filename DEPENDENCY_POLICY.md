# Dependency Version Policy

## Política de Versionado de Dependencias

Este proyecto utiliza **versionado exacto** (exact version pinning) para todas las dependencias NPM, eliminando los operadores `^` (caret) y `~` (tilde).

## Por Qué Versiones Exactas

### 🔒 Seguridad

- Protección contra ataques a la cadena de suministro (supply chain attacks)
- Prevención de actualizaciones automáticas que puedan introducir vulnerabilidades
- Control total sobre qué código se ejecuta en producción

### 📚 Casos Reales de Ataques

Ejemplos históricos de paquetes comprometidos:

- **event-stream** (2018): 2M+ descargas semanales, inyección de malware para robar Bitcoin
- **ua-parser-js** (2021): 8M+ descargas semanales, cryptominer inyectado
- **node-ipc** (2022): Protestware que eliminaba archivos en sistemas rusos
- **colors.js** (2022): Autor saboteó intencionalmente su propio paquete

### 🎯 Reproducibilidad

- Builds deterministas: mismo código, mismas dependencias, mismo resultado
- Debugging más fácil: sabes exactamente qué versiones están instaladas
- CI/CD consistente: mismo comportamiento en dev, staging y producción

## Formato de Versiones

### ❌ EVITAR (con operadores)

```json
{
  "dependencies": {
    "expo": "~54.0.13", // Permite 54.0.14, 54.0.15
    "react": "^19.1.0", // Permite 19.2.0, 19.9.0
    "ethers": ">=6.0.0" // Permite cualquier versión >= 6.0.0
  }
}
```

### ✅ USAR (versiones exactas)

```json
{
  "dependencies": {
    "expo": "54.0.13", // SOLO 54.0.13
    "react": "19.1.0", // SOLO 19.1.0
    "ethers": "6.13.5" // SOLO 6.13.5
  }
}
```

## Cómo Actualizar Dependencias

### 1. Revisar actualizaciones disponibles

```bash
npm outdated
```

### 2. Investigar cambios (SIEMPRE leer CHANGELOG)

```bash
# Revisar changelog del paquete
npm view <package-name> repository
# O visitar: https://www.npmjs.com/package/<package-name>
```

### 3. Actualizar manualmente en package.json

```json
// Cambiar de:
"ethers": "6.13.5"

// A:
"ethers": "6.13.6"
```

### 4. Probar exhaustivamente

```bash
# Limpiar y reinstalar
rm -rf node_modules package-lock.json
npm install

# Ejecutar tests
npm test

# Verificar compilación
npm run build
npm run typecheck

# Probar en desarrollo
npm start
```

### 5. Commit con mensaje descriptivo

```bash
git add package.json package-lock.json
git commit -m "⬆️ deps: update ethers 6.13.5 → 6.13.6

- Security patch for XXX
- Fixes bug in YYY
- Breaking changes: None
- Tested: ✅ Tests pass, ✅ Build successful"
```

## Excepciones

### Workspaces Internos

Los workspaces del monorepo usan `workspace:*` para referencias internas:

```json
{
  "dependencies": {
    "@smart-bit-wallet/shared": "workspace:*" // ✅ Correcto
  }
}
```

## Herramientas de Auditoría

### Verificar vulnerabilidades

```bash
npm audit

# Revisar reporte detallado
npm audit --json

# Intentar arreglar automáticamente (REVISAR CAMBIOS)
npm audit fix --dry-run
```

### Verificar actualizaciones

```bash
# Ver qué dependencias están desactualizadas
npm outdated

# Ver solo dependencias directas
npm outdated --depth=0
```

### Herramientas recomendadas

- **Snyk**: Monitoreo continuo de vulnerabilidades
- **Dependabot**: Pull requests automáticos para actualizaciones (GitHub)
- **Renovate**: Alternativa a Dependabot con más opciones
- **Socket.dev**: Detección de supply chain attacks en tiempo real

## Política de Actualización

### Actualizaciones de Seguridad

- **Prioridad**: CRÍTICA
- **Timeline**: Dentro de 48 horas
- **Proceso**: Actualizar, probar, deploy inmediato

### Actualizaciones de Bug Fixes (PATCH)

- **Prioridad**: ALTA
- **Timeline**: Dentro de 1 semana
- **Proceso**: Revisar changelog, actualizar, probar, deploy en próximo release

### Actualizaciones de Features (MINOR)

- **Prioridad**: MEDIA
- **Timeline**: Evaluar caso por caso
- **Proceso**: Revisar changelog, evaluar beneficios vs riesgos, planificar actualización

### Actualizaciones Breaking Changes (MAJOR)

- **Prioridad**: BAJA (salvo necesidad específica)
- **Timeline**: Planificar con antelación
- **Proceso**: Crear branch, migrar código, probar extensivamente, code review

## Archivos Afectados

Este proyecto aplica versiones exactas en:

- ✅ `/package.json` (root monorepo)
- ✅ `/apps/mobile/package.json` (React Native app)
- ✅ `/services/address-book/package.json` (Backend Lambda)
- ✅ `/infra/cdk/package.json` (Infrastructure)
- ✅ `/packages/*/package.json` (Shared packages)

## Referencias

- [npm semver documentation](https://docs.npmjs.com/cli/v10/configuring-npm/package-json#dependencies)
- [Dependency Confusion Attack](https://medium.com/@alex.birsan/dependency-confusion-4a5d60fec610)
- [The event-stream incident](https://blog.npmjs.org/post/180565383195/details-about-the-event-stream-incident)
- [Supply Chain Security Best Practices](https://cheatsheetseries.owasp.org/cheatsheets/NPM_Security_Cheat_Sheet.html)

## Última Actualización

- **Fecha**: 2025-10-20
- **Autor**: Pau MB (con asistencia de Claude Code)
- **Versión**: 1.0.0
