# Branching Strategy

  Campo       Valor
  ----------- ---------------------------
  Proyecto    Portfolio Manager
  Documento   06-branching-strategy.md
  Versión     1.11
  Fecha       2026-12-04
  Estado      Aprobado

------------------------------------------------------------------------

# Objetivo

Definir la estrategia de ramas, la convención de nombres y el flujo de
integración del proyecto **Portfolio Manager**, en cumplimiento del
requerimiento **RNF017 - Versionamiento**.

------------------------------------------------------------------------

# Estrategia

El proyecto utiliza un **flujo de promoción por entornos** (variante
simplificada de GitFlow) con tres ramas permanentes:

  Rama      Entorno       Contenido
  --------- ------------- ----------------------------------------------
  develop   Integración   Historias terminadas y revisadas. Base de todo
                          el trabajo diario.
  qa        Pruebas       Versión candidata en pruebas funcionales y de
                          regresión.
  main      Producción    Solo código validado en qa. Siempre estable.

    feature/HU007-...  ──PR──▶  develop  ──PR──▶  qa  ──PR──▶  main
    fix/BUG003-...     ──PR──▶  develop
    hotfix/BUG005-...  ──PR──▶  main  ──PR──▶  qa / develop (sincronizar)

## Reglas del flujo

1.  Las ramas de trabajo (`feature`, `fix`, `refactor`, `chore`, `docs`)
    se crean **desde `develop`** y vuelven a `develop` mediante Pull
    Request.
2.  `develop` se promueve a `qa` mediante un Pull Request
    `develop → qa` cuando hay un conjunto de historias listo para
    probar.
3.  `qa` se promueve a `main` mediante un Pull Request `qa → main`
    (release) cuando las pruebas son exitosas.
4.  Un `hotfix` se crea **desde `main`**, vuelve a `main` y después se
    sincroniza con Pull Requests `main → qa` y `main → develop`.
5.  Nadie hace push directo a `develop`, `qa` ni `main`.

El flujo se valida automáticamente en cada Pull Request (workflow
`branch-name.yml`): por ejemplo, un Pull Request `feature/... → main` es
rechazado.

------------------------------------------------------------------------

# Convención de nombres

    <tipo>/<ID>-<descripcion-corta>

Ejemplos:

    feature/HU007-iniciar-sesion
    feature/HT010-documentar-api
    fix/BUG003-token-no-expira
    chore/TASK002-actualizar-dependencias
    docs/branch-naming-convention

## Tipos

  Tipo       Uso                                Origen    Destino
  ---------- ---------------------------------- --------- ---------
  feature    Nueva funcionalidad (HU, HT)       develop   develop
  fix        Corrección de un defecto (BUG)     develop   develop
  hotfix     Corrección urgente en producción   main      main
  refactor   Mejora interna sin cambio          develop   develop
             funcional
  chore      Configuración, dependencias,       develop   develop
             CI/CD
  docs       Solo documentación                 develop   develop

## Reglas

1.  El `<ID>` es el identificador del backlog (`HU007`, `HT010`,
    `BUG003`, `TASK002`), no el número de la Issue en GitHub.
2.  El `<ID>` es obligatorio en `feature`, `fix` y `hotfix`; opcional en
    `refactor`, `chore` y `docs` cuando no existe una Issue.
3.  La descripción va en **minúsculas**, separada por guiones
    (kebab-case), de 2 a 5 palabras.
4.  Solo caracteres **ASCII**: sin tildes, sin `ñ`, sin espacios
    (`iniciar-sesion`, no `iniciar-sesión`).
5.  Las ramas de Dependabot (`dependabot/...`) quedan exentas y apuntan
    a `develop`.

------------------------------------------------------------------------

# Creación de la rama desde la Issue

Crear la rama desde la Issue la deja enlazada en la sección
**Development** de la tarjeta.

**Web:** Issue → *Development* → **Create a branch**:

-   **Branch source:** cambiar a `develop` (`main` solo para `hotfix`).
-   **Nombre:** GitHub propone `<número>-<título>` (por ejemplo
    `16-iniciar-sesión`): **editarlo** antes de confirmar.

**CLI:**

``` bash
gh issue develop <número> --name feature/HU007-iniciar-sesion --base develop --checkout
```

------------------------------------------------------------------------

# Commits

Se utiliza **Conventional Commits** con el ID del backlog como scope:

    <tipo>(<ID>): <descripción en inglés, en imperativo>

  Tipo de commit   Uso
  ---------------- ------------------------------------
  feat             Nueva funcionalidad
  fix              Corrección de defecto
  refactor         Cambio interno sin cambio funcional
  test             Pruebas
  docs             Documentación
  chore            Configuración, dependencias
  ci               Pipelines de CI/CD

Ejemplos:

    feat(HU007): add login page with form validation
    fix(BUG003): reject expired refresh tokens

------------------------------------------------------------------------

# Pull Requests

## Rama de trabajo → develop

1.  Base: `develop`.
2.  Título: `<tipo>(<ID>): <título de la Issue>`.
3.  Descripción: `Closes #<número>`. Al hacer merge la Issue se cierra
    y la tarjeta pasa a **🧪 Testing** (ver *Cierre de Issues y
    tablero*).

## develop → qa

-   Título: `release: promote develop to qa`.
-   Descripción: plantilla `promotion.md`, con la lista de Pull
    Requests e historias incluidas (`Refs #…`) y el plan de pruebas en
    QA.
-   Abrir con la plantilla:
    <https://github.com/ericksonvergara/portfolio-manager/compare/qa...develop?quick_pull=1&template=promotion.md&title=release:+promote+develop+to+qa>

## qa → main (release)

-   Título: `release: vX.Y.Z`.
-   Descripción: plantilla `release.md`, con `Refs #<número>` por cada
    historia incluida y la evidencia de QA. Las Issues ya están
    cerradas desde su merge en `develop`.
-   Tras el merge: crear el tag `vX.Y.Z` y mover las tarjetas incluidas
    de **🧪 Testing** a **✅ Done**. El tag crea el GitHub Release
    (`release.yml`) y despliega la versión en producción (`deploy.yml`,
    ver `docs/deploy/01-homelab.md`).
-   Abrir con la plantilla (cambiar `vX.Y.Z` en el título):
    <https://github.com/ericksonvergara/portfolio-manager/compare/main...qa?quick_pull=1&template=release.md&title=release:+vX.Y.Z>

## Cierre de Issues y tablero

`develop` es la rama por defecto del repositorio, y GitHub cierra una
Issue cuando un Pull Request enlazado se mergea en la rama por defecto.
El enlace se crea con `Closes #<número>` en la descripción o al crear
la rama desde la Issue (*Development*). Por eso:

  Merge                   Issue     Tarjeta
  ----------------------- --------- -------------------------
  trabajo → develop       Cerrada   🧪 Testing (automático)
  develop → qa            Cerrada   🧪 Testing
  qa → main (release)     Cerrada   ✅ Done (manual)

Para que una Issue cerrada no pase directamente a Done, el workflow
integrado del GitHub Project **Item closed** (*Project → ⋯ →
Workflows*) fija el estado **🧪 Testing** en lugar de **✅ Done**. Las
promociones y el release usan `Refs`, nunca `Closes`.

Un `hotfix` se mergea en `main`, que no es la rama por defecto: su Issue
no se cierra sola y se cierra manualmente tras el merge.

## Plantillas de Pull Request

  Plantilla                                      Uso
  ---------------------------------------------- ------------------------
  `.github/pull_request_template.md`             Por defecto: ramas de
                                                 trabajo → develop.
  `.github/PULL_REQUEST_TEMPLATE/promotion.md`   develop → qa.
  `.github/PULL_REQUEST_TEMPLATE/release.md`     qa → main.

GitHub solo aplica una plantilla de la carpeta `PULL_REQUEST_TEMPLATE/`
cuando la URL del Pull Request incluye `template=<archivo>`; por eso
las promociones se abren con los enlaces anteriores. Si se abren con
**New pull request** y cargan la plantilla por defecto, el workflow
*PR Autofill* la sustituye por la que corresponde.

## Descripción automática de los Pull Requests

El workflow `pr-autofill.yml` (lógica en `.github/scripts/pr-autofill.js`)
rellena los bloques marcados con `auto:<nombre>` y marca las casillas del
checklist que se pueden comprobar con la API. Se ejecuta al abrir o
actualizar el Pull Request y otra vez cuando termina el CI.

  Pull Request          Qué se rellena solo
  --------------------- ---------------------------------------------
  trabajo → develop     `Closes #` y la historia enlazada, tipos de
                        cambio, Unit / Integration Tests (según los
                        tests modificados), resultado del CI por job,
                        Regression Tests (colección de Postman en la
                        prueba de humo), breaking changes, notas de
                        despliegue y las casillas *Tests executed*,
                        *Branch is up to date* y *Related Issue(s)
                        linked*.
  develop → qa          Sprint y objetivo (según
                        `docs/Sprint_Development_Roadmap.md`), Pull
                        Requests incluidos, `Refs #`, tipos de
                        cambio, historias para los criterios de
                        aceptación, prueba de humo, Postman y
                        regresión de la API, breaking changes, notas
                        de despliegue, versión siguiente y las
                        casillas *CI green* y *Refs*.
  qa → main             Lo mismo, más la promoción validada y las
                        casillas *qa idéntico a lo probado*, *sin
                        bugs críticos* (Issues abiertas con `bug` y
                        `critical`), *Refs* y *versión decidida*.

La versión siguiente sube la menor si hay historias `feat` o breaking
changes, y el parche si solo hay mantenimiento (`v0.4.0` → `v0.4.1`).

También completa la barra lateral del Pull Request:

-   **Assignees:** el autor, si no hay nadie asignado.
-   **Labels:** las de las Issues enlazadas (en promociones y releases,
    las de todos los Pull Requests incluidos) y las que corresponden a
    los archivos cambiados: `backend`, `frontend`, `database`, `docker`,
    `nginx`, `ci`, `documentation` y `testing`. Solo añade etiquetas que
    ya existen y nunca quita ninguna.
-   **Milestone:** `Sprint N`. En los Pull Requests de trabajo sale de la
    línea `**Sprint:**` de la Issue enlazada (si no existe ese milestone,
    se usa el de la Issue); en promociones y releases, del roadmap. Solo
    si el Pull Request no tiene uno.
-   En promociones y releases no se copian las etiquetas de prioridad
    (`critical`, `high`, `medium`, `low`) de las historias.
-   **Development:** se completa con el `Closes #` de la descripción.

*Projects* y *Reviewers* no se rellenan: el token del workflow no puede
escribir en un Project de usuario, y GitHub no permite pedir revisión al
autor.

Se escriben a mano: el *Summary* y el *Objective* de los Pull Requests
de trabajo, la redacción final del resumen de la promoción, las pruebas
manuales (criterios de aceptación, regresión de interfaz, responsive) y
las casillas que requieren criterio humano. Las casillas marcadas a mano
se conservan; una casilla del checklist nunca se desmarca sola. Una
descripción sin bloques `auto:` no se modifica, y los Pull Requests de
Dependabot conservan la suya.

## Reglas comunes

1.  El CI y la validación de ramas deben estar en verde antes del merge.
2.  Merge mediante **Create a merge commit** (no *Squash*), para
    conservar los commits y que `develop`, `qa` y `main` compartan
    historia.
3.  Las ramas de trabajo se eliminan automáticamente tras el merge
    (*Settings → Automatically delete head branches*). `develop` y `qa`
    no se eliminan porque están protegidas con *Restrict deletions*.

## Ramas apiladas

Si una historia depende de otra que aún no está en `develop`, su rama se
crea desde la rama de la dependencia y su Pull Request apunta a ella.
Al hacer merge de la dependencia, GitHub cambia la base a `develop`
automáticamente.

------------------------------------------------------------------------

# Protección de ramas

Ruleset **Protect long-lived branches** (*Settings → Rules →
Rulesets*), con objetivo **solo** `main`, `qa` y `develop` (nunca *All
branches*):

-   Restrict deletions.
-   Block force pushes.
-   Require a pull request before merging (0 aprobaciones; método
    *Merge*).
-   Require status checks to pass: `Validate branch name` y
    `Quality Gate`. `Quality Gate` solo pasa si pasan `Backend`,
    `Frontend`, `Smoke Test - Docker & Postman` (stack completo con
    Docker Compose y la colección de Postman con Newman) y
    `SonarQube Cloud`. Se ejecuta
    siempre y falla si alguno de los cuatro falla o se cancela: con un
    `needs` simple quedaría *skipped*, y GitHub da por buena una
    comprobación requerida que se omite.

## Qué ejecuta el CI

El workflow `ci.yml` corre en cada push a las ramas de trabajo y
permanentes, y en cada Pull Request hacia `develop`, `qa` y `main`:

-   **Backend - Build & Test**: `./gradlew clean build` (compila, corre
    las pruebas unitarias y de integración, exige un 80 % de cobertura
    de líneas y ramas en `domain` y `application` y genera el jar).
-   **Frontend - Build & Test**: `npm ci`, lint (ESLint), formato
    (Prettier), pruebas con cobertura (Vitest) y build (`tsc -b` y
    Vite).
-   **Smoke Test - Docker & Postman**: levanta el stack con Docker
    Compose, comprueba las páginas y corre la colección de Postman con
    Newman.
-   **SonarQube Cloud**: con los informes de pruebas y cobertura de
    los dos primeros jobs, analiza backend, frontend, Dockerfiles, nginx
    y workflows (`sonar-project.properties`) y espera el *quality gate*
    de SonarQube (*Sonar way*): si no pasa, el job falla. Comenta el
    resultado en cada Pull Request. El plan Free solo analiza la rama
    principal del proyecto (`develop`) y los Pull Requests, así que el
    job solo corre en esos casos; en un push a otra rama no se ejecuta
    y el Quality Gate lo da por no aplicable (ese código se analiza en
    su Pull Request). Los Pull Requests de Dependabot o de forks no
    reciben el secreto `SONAR_TOKEN`: para ellos el análisis se omite;
    en cualquier otro caso, si falta el secreto, el job falla. El
    *Automatic Analysis* de SonarQube Cloud debe seguir desactivado.

Cada job publica sus resultados (pruebas, fallos y cobertura) en el
resumen de la ejecución (*Actions → run → Summary*), anota los tests
fallidos en el Pull Request y sube los informes completos como
artefactos (`backend-test-reports`, `frontend-test-reports`,
`newman-results`) durante 14 días.

------------------------------------------------------------------------

# Historial de Cambios

  Versión   Fecha        Descripción
  --------- ------------ ----------------------------------------------
  1.0       2026-10-16   Definición de la estrategia de ramas, la
                         convención de nombres y el flujo de Pull
                         Requests.
  1.1       2026-10-16   Ramas permanentes develop y qa, flujo de
                         promoción develop → qa → main, hotfix y
                         protección de ramas.
  1.2       2026-10-19   Plantillas de Pull Request para las
                         promociones develop → qa y qa → main.
  1.3       2026-10-20   Cierre de Issues al mergear en develop (rama
                         por defecto); las tarjetas pasan a Done en el
                         release.
  1.4       2026-10-20   Prueba de humo (Docker Compose + Newman) en el
                         CI como parte del Quality Gate.
  1.5       2026-10-20   Descripción automática de los Pull Requests
                         de trabajo, promociones y releases (PR
                         Autofill).
  1.6       2026-10-21   PR Autofill completa assignee, labels y
                         milestone.
  1.7       2026-10-23   Milestone por sprint en los Pull Requests de
                         trabajo; sin etiquetas de prioridad en
                         promociones; volúmenes e imágenes de Docker
                         en las notas de despliegue.
  1.8       2026-10-30   Las notas de despliegue listan también las
                         variables opcionales (comentadas en
                         `.env.example`), que un entorno real suele
                         necesitar.
  1.9       2026-12-02   El CI publica resultados y cobertura de cada
                         job; lint y formato del frontend; build del
                         backend con jar; Quality Gate falla si un
                         job falla o se cancela (HT016, HT017).
  1.10      2026-12-04   Análisis con SonarQube Cloud en el CI, parte
                         del Quality Gate (HT012); solo en Pull
                         Requests y en `develop` (plan Free).
  1.11      2026-12-04   El tag de release también despliega en
                         producción (HT018).
