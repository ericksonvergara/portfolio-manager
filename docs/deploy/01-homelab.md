# Despliegue en el Homelab

  Campo       Valor
  ----------- ---------------------------
  Proyecto    Portfolio Manager
  Documento   01-homelab.md
  Versión     1.0
  Fecha       2026-12-04
  Estado      Aprobado

------------------------------------------------------------------------

# Objetivo

Describir cómo se despliega **Portfolio Manager** en producción (el
homelab, detrás de Cloudflare) de forma automatizada con Docker Compose,
cómo se valida cada despliegue y cómo se vuelve a una versión anterior
(**HT018 - Automatizar el despliegue**).

------------------------------------------------------------------------

# Arquitectura

```
git tag vX.Y.Z ──► .github/workflows/deploy.yml
   1. Build Images (ubuntu-latest)
        construye backend y frontend y los publica en GHCR:
        ghcr.io/ericksonvergara/portfolio-manager-{backend,frontend}:vX.Y.Z
   2. Deploy to Production (runner self-hosted del homelab)
        deploy/deploy.sh vX.Y.Z:
        backup de Postgres → pull → docker compose up
        → /api/health y página principal → si falla: rollback

Visitante ──► Cloudflare ──► Cloudflare Tunnel (cloudflared)
          ──► 127.0.0.1:8081 nginx ──► frontend / backend ──► postgres
```

-   **Sin puertos abiertos**: el tráfico entra por el túnel y GitHub
    llega al servidor a través del runner, que es quien abre la conexión
    hacia GitHub.
-   **Secretos solo en el servidor**: el `.env` de producción vive en
    `/opt/portfolio-manager/.env`; ni el repositorio ni GitHub lo ven.
-   **Imágenes inmutables por versión**: cada release tiene sus imágenes
    en GHCR, así que volver a una versión anterior no requiere
    reconstruir nada.
-   **IP real del visitante**: nginx toma la IP de `CF-Connecting-IP`
    (Cloudflare la escribe siempre), de modo que las visitas, los
    límites anti-abuso y la auditoría ven al visitante y no al túnel.

  Archivo                                   Uso
  ----------------------------------------- ---------------------------------------------
  `.github/workflows/deploy.yml`            Construye, publica y despliega cada release.
  `deploy/deploy.sh`                        Despliega, valida y hace rollback (servidor).
  `deploy/docker-compose.prod.yaml`         Stack de producción (sin Mailpit ni build).
  `deploy/production.env.example`           Plantilla del `.env` del servidor.
  `nginx/nginx.conf`                        Proxy; IP real desde `CF-Connecting-IP`.

------------------------------------------------------------------------

# Preparación del servidor (una sola vez)

Mini PC Linux x86_64 con Docker. Los comandos se ejecutan en el
servidor.

## 1. Docker

Docker Engine con el plugin de Compose (`docker compose version` debe
responder). Guía oficial: <https://docs.docker.com/engine/install/>.

## 2. Usuario del runner

Un usuario propio para el runner, sin `sudo`. Pertenecer al grupo
`docker` equivale a tener control del servidor: por eso este usuario
solo se usa para desplegar.

``` bash
sudo useradd --create-home --shell /bin/bash deploy
sudo usermod -aG docker deploy
sudo mkdir -p /opt/portfolio-manager
sudo chown deploy:deploy /opt/portfolio-manager
```

## 3. Archivo `.env` de producción

Copiar `deploy/production.env.example` del repositorio al servidor
como `/opt/portfolio-manager/.env` y completarlo allí:

``` bash
sudo -iu deploy
nano /opt/portfolio-manager/.env      # pegar la plantilla y completarla
chmod 600 /opt/portfolio-manager/.env
openssl rand -base64 32               # POSTGRES_PASSWORD
openssl rand -base64 48               # JWT_SECRET
```

-   `PUBLIC_URL`: la dirección pública, por ejemplo
    `https://portfolio.<tu-dominio>` (sin `/` final).
-   `ADMIN_EMAIL` y `ADMIN_PASSWORD` crean el administrador en el
    primer arranque; después pueden borrarse del `.env`.
-   `MAIL_*`: mientras no haya un servidor SMTP, los correos
    (recuperación de contraseña, avisos de contacto) fallan y el error
    queda en el log del backend.

## 4. Runner self-hosted

En GitHub: *Settings → Actions → Runners → New self-hosted runner*,
**Linux / x64**. Ejecutar los comandos que muestra GitHub como el
usuario `deploy` (en `/home/deploy/actions-runner`), añadiendo la
etiqueta que usa el workflow en el paso `config.sh`:

``` bash
./config.sh --url https://github.com/ericksonvergara/portfolio-manager \
  --token <token que muestra GitHub> --labels portfolio-production
```

Después, instalarlo como servicio para que arranque con el servidor:

``` bash
sudo ./svc.sh install deploy
sudo ./svc.sh start
```

El runner debe aparecer como **Idle** en *Settings → Actions →
Runners*.

## 5. Cloudflare Tunnel

En *Cloudflare Zero Trust → Networks → Tunnels*, en el túnel que ya usa
el homelab, añadir un *Public Hostname*:

  Campo       Valor
  ----------- ----------------------------
  Subdomain   `portfolio` (o el elegido)
  Domain      tu dominio
  Service     `HTTP` → `localhost:8081`

Esto vale cuando `cloudflared` corre directamente en el servidor (como
servicio). Si corre en un contenedor, `localhost` es el propio
contenedor: en ese caso usar la IP del servidor en la red local y poner
`HTTP_BIND=<esa IP>:8081` en el `.env`. Nunca publicar el puerto de
nginx en Internet: nginx confía en `CF-Connecting-IP` desde direcciones
locales y privadas.

------------------------------------------------------------------------

# Configuración en GitHub (una sola vez)

1.  *Settings → Environments → New environment*: `production`.
    -   *Deployment branches and tags → Selected branches and tags →
        Add rule*: tipo **Tag**, patrón `v*`. Así ningún otro ref puede
        usar el entorno.
    -   *Environment variables*: `PUBLIC_URL` =
        `https://portfolio.<tu-dominio>`. El workflow comprueba al final
        que el sitio responde a través de Cloudflare.
    -   Opcional: *Required reviewers* (tú mismo) para aprobar cada
        despliegue antes de que empiece.
2.  *Settings → Actions → General → Approval for running fork pull
    request workflows from contributors*: **Require approval for all
    external contributors**. El repositorio es público: sin esta
    aprobación, un Pull Request desde un fork podría intentar ejecutar
    código en el runner del homelab.
3.  Tras el primer despliegue, las imágenes aparecen en *Packages* del
    perfil, enlazadas al repositorio. Son privadas: el runner las
    descarga con el `GITHUB_TOKEN` del propio workflow.

------------------------------------------------------------------------

# Desplegar

El despliegue forma parte del release (ver
`docs/github/06-branching-strategy.md`): tras el merge de `qa → main`,
crear y subir el tag.

``` bash
git checkout main && git pull
git tag -a vX.Y.Z -m "Release vX.Y.Z"
git push origin vX.Y.Z
```

El tag lanza `release.yml` (GitHub Release) y `deploy.yml`
(despliegue). El progreso se ve en *Actions → Deploy*.

## Qué valida cada despliegue

1.  **Backup** de la base de datos antes de tocar nada.
2.  **Salud**: `/api/health` responde `UP` (el backend arrancó, aplicó
    las migraciones y llega a la base de datos) y la página principal
    carga, ambas a través de nginx. Hay hasta 4 minutos para lograrlo.
3.  **Sitio público**: si existe la variable `PUBLIC_URL`, el mismo
    `/api/health` a través de Cloudflare.

Si el paso 2 falla, el despliegue se revierte solo (ver abajo) y el job
termina en rojo.

------------------------------------------------------------------------

# Rollback

## Automático

Si la nueva versión no queda sana a tiempo, `deploy.sh` muestra el log
del backend, vuelve a levantar la versión anterior, comprueba que esté
sana y falla con el mensaje
`vX.Y.Z is not healthy: rolled back to vA.B.C, which is running.`

## Manual

Para volver a una versión anterior que sí arrancó pero tiene un
problema: *Actions → Deploy → Run workflow*, con `version` = el tag
anterior (por ejemplo `v0.9.0`). Sus imágenes siguen en GHCR, así que
no se reconstruye nada.

## Base de datos

El rollback cambia las imágenes, pero **no deshace las migraciones de
Flyway**: la versión anterior arranca con el esquema nuevo (Flyway
ignora las migraciones que no conoce). Por eso cada migración debe ser
compatible con la versión anterior (añadir columnas o tablas, no
renombrarlas ni borrarlas en la misma release). Si hiciera falta
volver también los datos, restaurar el backup de ese despliegue:

``` bash
cd /opt/portfolio-manager
export APP_VERSION="$(basename "$(readlink current)")"
compose() { docker compose -p portfolio-manager --env-file .env -f current/docker-compose.prod.yaml "$@"; }
compose stop backend
gunzip -c backups/<fecha>-before-vX.Y.Z.sql.gz \
  | compose exec -T postgres sh -c 'psql -q -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
compose start backend
```

------------------------------------------------------------------------

# Operación

  Qué                       Dónde / cómo
  ------------------------- ---------------------------------------------------
  Versión en ejecución      `readlink /opt/portfolio-manager/current`
  Backups                   `/opt/portfolio-manager/backups` (los 10 últimos)
  Archivos por versión      `/opt/portfolio-manager/releases` (las 5 últimas)
  Estado de los servicios   `compose ps` (con la función `compose` de arriba)
  Logs del backend          `compose logs --tail 200 backend`
  Logs de nginx             `compose logs --tail 200 nginx`

Los logs de cada contenedor rotan a los 10 MB (5 archivos). Los
volúmenes `postgres-data` y `uploads` sobreviven a cada despliegue y
rollback.

------------------------------------------------------------------------

# Historial de Cambios

  Versión   Fecha        Descripción
  --------- ------------ ----------------------------------------------
  1.0       2026-12-04   Despliegue automatizado en el homelab con
                         Docker Compose, Cloudflare Tunnel y runner
                         self-hosted; validación y rollback (HT018).
