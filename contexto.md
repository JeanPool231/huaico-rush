# Huaico Rush

> Videojuego para navegador controlado **solo con la cabeza** usando MediaPipe, para concientizar sobre los peligros del huaico en el Perú.
> Trabajo **PC4**: videojuego con MediaPipe, exposición en la Semana 14.

![estado](https://img.shields.io/badge/estado-diseño%20cerrado-green)

---

## Índice

1. [Condiciones del profesor](#1-condiciones-del-profesor)
2. [Concepto](#2-concepto)
3. [Controles](#3-controles-solo-cabeza-mediapipe-face-landmarker)
4. [Flujo completo de una partida](#4-flujo-completo-de-una-partida)
5. [Escenarios y fases](#5-escenarios-y-fases)
6. [Obstáculos](#6-obstáculos)
7. [Objetos en la pista: botiquines y animales](#7-objetos-en-la-pista-botiquines-y-animales)
8. [Vidas y qué pasa si te alcanza el huaico](#8-vidas-y-qué-pasa-si-te-alcanza-el-huaico)
9. [Tienda y mochila de emergencia](#9-tienda-y-mochila-de-emergencia)
10. [Calma entre oleadas](#10-calma-entre-oleadas-puesto-de-abastecimiento)
11. [Llegada al refugio y estadísticas](#11-llegada-al-refugio-y-estadísticas)
12. [Mensajes de concientización](#12-mensajes-de-concientización)
13. [Dirección visual](#13-dirección-visual)
14. [Stack técnico](#14-stack-técnico-web)
15. [Reparto del equipo](#15-reparto-4-integrantes)
16. [Esquema del informe](#16-esquema-del-informe-docx)
17. [Pendientes](#17-pendientes)

---

## 1. Condiciones del profesor

| Requisito | Cómo lo cumplimos |
|---|---|
| Equipos de hasta 4 integrantes | Reparto en 4 roles (§15) |
| Videojuego de **5 minutos** usando MediaPipe | 9 fases × 30 s = **4:30 de carrera**, más tienda, pausas e intro ≈ 6:45 de sesión. Todo se controla con MediaPipe Face Landmarker |
| Exponer el código en la Semana 14 | Vista de landmarks en vivo junto al juego y modo debug |
| Demo con un compañero **externo** al equipo | Calibración + tutorial de gestos al inicio, dinero inicial para la tienda y sin game over que corte la partida |
| Informe `.docx` (problema, justificación, solución) | Estructura en §16 |
| Código en `.zip` → `PC4_Nombre_Apellido.zip` | Este repositorio, con un lanzador de un clic (§14) |

**Rúbrica:** Exposición 8 p · Código 5 p · Informe 7 p.

---

## 2. Concepto

El jugador huye de un **huaico** que baja por las calles. La **vista es aérea en 3D, a 45°**: la cámara está por encima y delante del personaje, que corre hacia ella mientras el huaico lo persigue desde el fondo (estilo persecución de juego de plataformas).

- La calle tiene **3 carriles**.
- El huaico **se va comiendo las casas**: se rompen, salen volando tejas, ladrillos y tablas, y queda una nube de polvo.
- En el camino hay que **esquivar obstáculos**, **recoger botiquines** y **rescatar animales** (perros y gatos).
- Antes de empezar, el jugador **arma su mochila de emergencia** en una tienda.
- El huaico llega **por oleadas**: entre un tramo y otro se calma un momento y puedes reabastecerte.
- Al final, el jugador **sale del cauce y sube a una zona alta** donde está el refugio. Ahí ve sus estadísticas.

**Idea central del mensaje:** prepara tu mochila **antes**, no regreses cuando el huaico se calma, y **aléjate del cauce hacia zonas altas**.

---

## 3. Controles (solo cabeza, MediaPipe Face Landmarker)

| Gesto | En carrera | En tienda / menús |
|---|---|---|
| Inclinar la cabeza ← / → (oreja hacia el hombro) | Cambiar de carril | Mover la selección |
| Levantar la cabeza ↑ | Saltar | Comprar el artículo seleccionado |
| Bajar la cabeza ↓ | Agacharse | Terminar / salir |

- **Calibración** de 3 s al inicio ("mira al frente"): se guarda la inclinación y la posición vertical neutrales del jugador (por si tiene la cabeza un poco ladeada de forma natural).
- **Izquierda/derecha = inclinar, no girar.** Al girar la cabeza el jugador dejaba de ver la pantalla; inclinándola sigue mirando al frente. Se mide el **ángulo de la línea entre los ojos** (landmarks `33` y `263`). Umbral ≈ 11°, margen ≈ 6°.
- **Arriba/abajo:** posición de la nariz (`1`) a lo largo del eje frente (`10`) → mentón (`152`). Al medirse sobre el eje de la cara, inclinar la cabeza no la altera y no importa la distancia a la cámara.
- **Suavizado** con media móvil y **umbral con margen**: la acción no se repite hasta que la cabeza vuelve al centro.
- No se usa teclado. El teclado solo existe como **modo debug** para que el equipo pruebe sin cámara.

---

## 4. Flujo completo de una partida

```
TÍTULO + CALIBRACIÓN (~15 s)
   ↓
TUTORIAL DE GESTOS (~15 s)
   ↓
TIENDA INICIAL (sin límite de tiempo)  → armas tu mochila (3 espacios)
   ↓
ANIMACIÓN DE ENTRADA (~15 s, se puede saltar)
   ↓
ESCENARIO 1 · EL BARRIO       Fase 1 → Fase 2 → Fase 3   (1:30 sin parar)
   ↓
🟫 CALMA ENTRE OLEADAS (30 s)  → «¿Sabías que…?» + puesto de abastecimiento
   ↓
ESCENARIO 2 · LA CARRETERA    Fase 4 → Fase 5 → Fase 6   (1:30 sin parar)
   ↓
🟫 CALMA ENTRE OLEADAS (30 s)  → «¿Sabías que…?» + puesto (aquí siempre hay linterna)
   ↓
ESCENARIO 3 · LA NOCHE        Fase 7 → Fase 8 → Fase 9   (1:30 sin parar)
   ↓
SUBIDA A ZONA ALTA → REFUGIO (~15 s)
   ↓
ESTADÍSTICAS (~20 s)
```

| Parte | Tiempo aprox. |
|---|---|
| Título + calibración + tutorial | 30 s |
| Tienda inicial | ~30 s (sin límite) |
| Animación de entrada | 15 s |
| **Carrera (9 fases)** | **4:30** |
| 2 calmas entre oleadas | 1:00 |
| Refugio + estadísticas | 35 s |
| **Total** | **≈ 7:15** |

> Si hay que recortar para la demo, se puede saltar la animación de entrada y acortar el tutorial.

### 4.1 Título + calibración
- Fondo de lluvia sobre el barrio, logo **HUAICO RUSH** y la cámara de MediaPipe en una esquina mostrando la malla de la cara.
- Texto: **"Mira al frente 3 segundos para empezar"**. La calibración funciona como el botón "Start".

### 4.2 Tutorial de gestos
- Tres pasos rápidos, cada uno se confirma haciendo el gesto una vez:
  1. "Inclina la cabeza para cambiar de carril" ✔
  2. "Levanta la cabeza para saltar" ✔
  3. "Baja la cabeza para agacharte" ✔
- Si el gesto no se detecta en 5 s, se muestra una ayuda visual (flecha animada sobre la cara).

### 4.3 Tienda inicial
Ver §9.

### 4.4 Animación de entrada
- Barrio de noche, lluvia. Suena la **alerta** (sirena / mensaje de alerta temprana) y retumba la quebrada.
- El personaje sale de su casa, ve bajar el huaico y empieza a correr.
- La cámara gira hasta quedar en la vista de 45° del juego **sin corte**, y empieza la fase 1.
- Mensaje: *"Ante una alerta, no esperes: evacúa."*

---

## 5. Escenarios y fases

**3 escenarios × 3 fases de 30 s = 9 fases (4:30).**

- Las **fases** son niveles de dificultad **dentro de la misma carrera**: al pasar de una a otra **no te detienes**. Aparece un aviso de 2 s, por ejemplo *"FASE 2 · ¡más rápido!"*, y el juego se acelera.
- Los **escenarios** son tramos separados por una **calma entre oleadas** (§10).
- Los 3 escenarios usan **el mismo motor y la misma calle de 3 carriles**. Solo cambian la paleta de colores, los objetos de los costados y algunos obstáculos. Así no se triplica el trabajo.

### Curva de dificultad dentro de un escenario

| Fase | Qué cambia |
|---|---|
| 1.ª del escenario | Velocidad base, obstáculos separados y de uno en uno |
| 2.ª | Más rápido, obstáculos más seguidos |
| 3.ª | Lo más rápido del escenario, obstáculos **combinados** (por ejemplo, roca en un carril y tronco en otro a la vez) |

Al empezar un escenario nuevo, la velocidad baja un poco respecto a la fase anterior, pero arranca **más alta** que el escenario anterior.

### Los 3 escenarios

| Escenario | Fases | Ambiente | Obstáculos nuevos | Para qué sirve |
|---|---|---|---|---|
| **1. El barrio** | 1–3 | Día nublado, lluvia. Casas de colores del mockup, postes | Roca, tronco, barrera | Aprender los 3 gestos con dificultad suave |
| **2. La carretera** | 4–6 | Atardecer. Río desbordado al costado, puente, cerros | Auto varado, poste caído, **charcos de lodo** | Más velocidad. Las **botas** sirven aquí |
| **3. La noche** | 7–9 | Sin luz eléctrica. Solo relámpagos ocasionales | Cables caídos | La **linterna** se vuelve importante |
| **Final** | — | Aparece el letrero **"ZONA SEGURA →"** | — | Gesto final para subir al refugio (§11) |

**Modo noche (escenario 3):**
- Sin linterna, solo se ve un círculo pequeño de luz alrededor del personaje. Los relámpagos iluminan todo por un instante cada cierto tiempo.
- Con linterna, se ve un cono de luz largo hacia adelante y los obstáculos se distinguen a tiempo.

---

## 6. Obstáculos

| Obstáculo | Escenario | Cómo se evita |
|---|---|---|
| Roca | 1, 2, 3 | Cambiar de carril |
| Tronco | 1, 2, 3 | Saltar |
| Barrera (azul con franjas) | 1, 2 | Agacharse |
| Auto varado | 2, 3 | Cambiar de carril |
| Poste caído | 2, 3 | Saltar |
| Charco de lodo | 2, 3 | Cambiar de carril. Si lo pisas **te frena** y el huaico se acerca. **Con botas no te frena** |
| Cables caídos | 3 | Agacharse |

- Chocar con un obstáculo = **pierdes 1 vida** (o se rompe el **casco**, si lo llevas).
- Al pasar, el lodo se traga los obstáculos que quedaron atrás.

---

## 7. Objetos en la pista: botiquines y animales

No hay monedas en la pista, para no saturar los carriles. Solo hay dos tipos de objetos para recoger.

### 7.1 Botiquín (cura)
- Recupera **1 vida**.
- Si tienes todas las vidas, da puntos extra.
- Aparecen poco: unos 2 por escenario.

### 7.2 Animales (perros y gatos)
- Aparecen en un carril: en la calle, sobre una caja o en un techo caído.
- Para rescatarlos **solo hay que pasar por su carril**. No hay gesto extra.
- Con el **silbato** (§9), los animales de los carriles vecinos se acercan solos (efecto imán).
- **Unos 12–15 por partida** (≈ 5 por escenario). Rescatarlos todos es difícil, así que da ganas de volver a jugar.
- Si te golpean, **no pierdes animales**. Castigar eso frustraría al jugador nuevo.

**Cómo se ven en pantalla sin saturar:**
- Como máximo **3 animales visibles** corren detrás del personaje, en fila.
- Desde el 4.º, el último de la fila lleva una burbuja con el contador: **🐕 +7**.
- En el **refugio** aparecen **todos** juntos entrando con el personaje. Es el momento emotivo del final.

---

## 8. Vidas y qué pasa si te alcanza el huaico

- Empiezas con **3 vidas** (4 si compraste el botiquín en la tienda).
- **Sin game over que corte la partida**, para que la demo siempre llegue al final:
  - Chocar → pierdes 1 vida y **el huaico se acerca**.
  - Pisar lodo sin botas → te frenas y el huaico se acerca.
  - Si llegas a 0 vidas → **"¡El huaico te alcanzó!"**: pierdes puntos, reapareces con 2 vidas y el huaico retrocede un poco.
- La distancia al huaico se ve en pantalla (el huaico se ve más grande) y en una barra del HUD.

### HUD

- Escenario y fase actual (9 segmentos), tiempo de la fase y total.
- Vidas (corazones) + icono de casco si está activo.
- Animales rescatados 🐕 y dinero S/.
- Los 3 espacios de la mochila con sus iconos.
- Alerta **"¡El huaico te alcanza!"** cuando está cerca.
- Ventana con la cámara y el gesto detectado.

---

## 9. Tienda y mochila de emergencia

La **mochila de emergencia** es lo que recomienda INDECI. En el juego, el jugador la arma con sus propias decisiones.

### 9.1 Artículos

Precios iniciales, ajustables en `config.js`:

| Artículo | Precio | Efecto en el juego | Mensaje real |
|---|---|---|---|
| **Linterna** | S/ 15 | En el escenario de noche ves mucho más lejos | Los huaicos cortan la luz |
| **Casco** | S/ 15 | Escudo: absorbe 1 golpe y se rompe | Protege de caídas de objetos |
| **Botiquín** | S/ 10 | Empiezas con +1 vida | Primeros auxilios |
| **Radio** | S/ 12 | Muestra iconos de alerta de los obstáculos que vienen, con más anticipación | Alerta temprana (SENAMHI) |
| **Silbato** | S/ 8 | Imán: atrae a los animales de los carriles vecinos | Pedir auxilio / llamar |
| **Botas de jebe** | S/ 10 | Los charcos de lodo ya no te frenan | Ropa y calzado adecuados |
| **Agua y comida** | S/ 5 | +dinero y +puntos al final | Supervivencia de 72 horas |

### 9.2 Reglas
- **La mochila tiene 3 espacios.** No se puede llevar todo: hay que priorizar.
- **Los artículos se gastan en cada partida** (el casco se rompe, el botiquín se usa). Si fueran permanentes, a la 3.ª partida tendrías todo y la tienda dejaría de importar.
- **El dinero se guarda entre partidas** (en el `localStorage` del navegador). Cuanto más juegas, más puedes comprar.
- **Dinero inicial: S/ 60** en la primera partida (alcanza para 3 o 4 artículos). Luego se guarda lo que ganes; «Reiniciar el dinero guardado» vuelve a S/ 60.
- Hay un botón oculto en modo debug para **reiniciar el dinero** antes de la demo.

### 9.3 Cómo se gana dinero
Al terminar **cada fase** el dinero se suma solo en el HUD, sin cortar la carrera (solo aparece el aviso *"FASE N · ¡más rápido!"*). El **detalle** de lo ganado por fase se muestra **únicamente al final**, en la pantalla de estadísticas:

| Concepto | Dinero |
|---|---|
| Completar la fase | S/ 3 |
| Cada animal rescatado en la fase | S/ 2 |
| Fase sin golpes | S/ 3 |
| Agua y comida en la mochila | +S/ 1 por fase |

Al final de la partida se suma un bono por las vidas que te quedan. Valores ajustables en `config.js`.

### 9.4 Pantalla de tienda
- Los artículos van en una fila de tarjetas (icono, nombre, precio y efecto en una línea).
- **Inclinar la cabeza** mueve la selección, **levantarla** compra y **bajarla** termina.
- **Sin límite de tiempo:** el jugador recién se está acostumbrando a los gestos, así que no se le apura. Termina cuando baja la cabeza o cuando llena los 3 espacios; luego empieza la animación de entrada con lo que haya comprado.

---

## 10. Calma entre oleadas (puesto de abastecimiento)

**Base real:** los huaicos suelen bajar **por oleadas**. Una masa de lodo baja, se calma un rato y luego viene otra, a veces más fuerte. Mucha gente regresa a su casa durante esa calma, y es cuando ocurren tragedias.

**Cuándo:** solo **entre escenarios** (después de la fase 3 y de la fase 6). Son 2 en total. Entre fases del mismo escenario no hay pausa.

**Qué pasa en pantalla (30 s):**
1. **0–3 s:** el huaico se detiene y **el lodo de atrás se desvanece** (2,5 s). Mensaje: *"El huaico se detuvo… pero no regreses. Suelen venir más oleadas."*
2. **3–8 s:** **"¿Sabías que…?" a pantalla completa** con un dato de prevención. No se puede saltar, para que sí o sí se lea.
3. **8–27 s:** **puesto de abastecimiento**. Bajar la cabeza lo cierra antes.
4. **27–30 s:** vuelve el lodo, sale **"¡Se viene otra oleada!"** con cuenta de 3 s.
5. Un **telón con el nombre del escenario** ("La carretera", "La noche") tapa el cambio de escenario y la persecución sigue.

**Reglas del puesto:**
- Sirve para **reponer** lo que se gastó: el casco roto o el botiquín usado.
- **Más caro** (×1.5) y con **menos artículos** que la tienda inicial (2 o 3 al azar). Esto refuerza la lección: **la mochila se prepara antes, no durante la emergencia.**
- El puesto antes del escenario de noche **siempre ofrece la linterna**, como segunda oportunidad, pero más cara.
- Si la mochila está llena, comprar algo nuevo **reemplaza** un artículo.
- Se maneja con los mismos gestos que la tienda inicial. Bajar la cabeza sale antes del puesto.

---

## 11. Llegada al refugio y estadísticas

### 11.1 Subida a zona alta (el gesto final)
- En los últimos segundos de la fase 9 aparece un letrero verde **"ZONA SEGURA →"** y una subida al costado de la calle, con el refugio arriba.
- El jugador debe **inclinar la cabeza hacia ese lado** para salir del cauce y subir.
- El huaico pasa por abajo sin alcanzarlo.
- Si no lo hace a tiempo, hay una **segunda subida** más adelante. Queda registrado en las estadísticas ("reaccionaste en 1.2 s").
- Así el juego enseña lo correcto haciéndolo: **en la vida real no se corre cauce abajo; se sale del cauce hacia zonas altas.**

### 11.2 Llegada al refugio
- Carpas de refugio y gente esperando en la loma.
- El personaje llega y **todos los animales rescatados entran con él**, aunque sean 15.

### 11.3 Pantalla de estadísticas
- Tiempo total y distancia recorrida.
- Vidas restantes y golpes recibidos.
- Obstáculos esquivados / total.
- **Animales rescatados: x / total.**
- Botiquines recogidos.
- Tiempo de reacción en la subida final.
- Precisión de gestos (gestos correctos / intentos).
- Mochila: *"Tu mochila tenía 3 de los 7 artículos recomendados"*.
- Dinero ganado en esta partida y total acumulado.
- **Medalla:** 🥉 Sobreviviente · 🥈 Prevenido · 🥇 Rescatista (según puntaje y animales).
- **3 lecciones clave** con su fuente:
  1. Prepara tu mochila de emergencia **antes** de la temporada de lluvias.
  2. Si baja un huaico, **aléjate del cauce hacia zonas altas**. No corras cauce abajo.
  3. **No regreses** cuando el huaico se calma: suelen venir más oleadas.
- Al final: "Mira al frente para jugar de nuevo".

---

## 12. Mensajes de concientización

Dónde aparece el mensaje en el juego:

| Momento | Mensaje |
|---|---|
| Animación de entrada | Ante una alerta, evacúa de inmediato |
| Tienda inicial | Qué lleva una mochila de emergencia y para qué sirve cada cosa |
| Calma entre oleadas | No regreses: los huaicos vienen por oleadas + "¿Sabías que…?" |
| Escenario de noche | Los huaicos cortan la luz: por eso la linterna |
| Rescate de animales | Las mascotas también son parte del plan de evacuación |
| Subida final | Aléjate del cauce hacia zonas altas |
| Estadísticas | Las 3 lecciones clave + dónde informarse |

> Todos los datos se sacan de fuentes oficiales (**INDECI, CENEPRED, SENAMHI**) y se guardan en `content/tips.json` con su fuente. Se citan en el informe.

---

## 13. Dirección visual

Referencia principal: **`docs/animacion-huaico.html`**. Así debe verse el juego.

- **Cámara:** aérea a 45°, el personaje corre hacia la cámara y el huaico lo persigue desde el fondo.
- **Casas:** techos de tejas y calamina, paredes de colores (amarillo, celeste, salmón, verde agua, ladrillo), puertas, ventanas con reja, postes de luz.
- **Huaico:** masa de lodo oscura con capas de flujo, espuma, rocas, troncos, llantas y calaminas arrastradas, salpicaduras, lluvia y bordes oscurecidos. Destruye las casas: vuelan tejas, ladrillos y tablas, y queda polvo.
- **Personaje:** casaca impermeable amarilla con franja reflectiva, jean, botas de jebe verdes y cara asustada. Lleva la mochila visible en la espalda.
- **Animales:** perros y gatos simples y tiernos, con animación de carrera.
- **Obstáculos 3D:** tronco cilíndrico, barrera azul con franjas, roca facetada, auto, poste, charco y cables.
- **Paleta por escenario:** barrio = gris lluvioso · carretera = naranja de atardecer · noche = azul oscuro con relámpagos.

Archivos de referencia (en `escape-del-huaico.zip`):
- `docs/preview-huaico.html`: pantalla de juego (imagen fija).
- `docs/animacion-huaico.html`: animación en loop de 6 s (corre, se agacha, salta, cambia de carril; el huaico avanza y destruye casas). Se puede cambiar la velocidad con `?speed=0.5` o `?speed=2`.

> Ambos son **mockups**. El código de dibujo (la proyección `P(x, h, z)`, las casas y el huaico) **se reutiliza** en el juego.

---

## 14. Stack técnico (web)

Se eligió **web** en vez de Python/Pygame porque el mockup ya está hecho en HTML/JS y su código de dibujo se reutiliza directamente.

- **HTML + JavaScript** (sin framework) y **Canvas/SVG** para el render, con la misma proyección del mockup:
  ```
  cámara a 45° → yc = (dy + dz)/√2 ,  zc = (dz − dy)/√2
  x_pantalla = cx + f·x/zc ,  y_pantalla = cy − f·yc/zc
  ```
- **MediaPipe Tasks Vision · Face Landmarker** (versión JS) para la cabeza.
- **Sonido:** Web Audio (lluvia, retumbo, sirena, ladridos, efectos).
- **Guardado:** `localStorage` para el dinero acumulado y el mejor puntaje.

### Cosas importantes
- **La cámara solo funciona en `localhost` o `https`.** No se puede abrir el `index.html` con doble clic. Por eso el zip lleva un lanzador:
  - `iniciar.bat` (Windows) / `iniciar.sh` (Linux/Mac) → levanta un servidor local (`python -m http.server 8000`) y abre el navegador.
- **Los modelos y archivos de MediaPipe van dentro del zip** (`models/` y `lib/`), no se descargan de internet. Si el wifi del aula falla, la demo igual funciona.
- **Modo debug** con la tecla `D`: muestra los landmarks y los valores de los umbrales, permite jugar con las flechas del teclado y reinicia el dinero. Sirve para la exposición del código.

### Estructura de carpetas

```
huaico-rush/
├── index.html
├── iniciar.bat / iniciar.sh     # lanzador con servidor local
├── css/
│   └── style.css
├── js/
│   ├── main.js                  # loop principal + máquina de estados (pantallas)
│   ├── config.js                # umbrales, velocidades, precios, duración de fases
│   ├── vision/
│   │   ├── headTracker.js       # Face Landmarker + calibración + suavizado
│   │   └── gestures.js          # pose de cabeza → acción
│   ├── render/
│   │   ├── projection.js        # 3D → pantalla (fórmula del mockup)
│   │   ├── world.js             # calle, casas, escenarios, paletas
│   │   ├── huaico.js            # masa de lodo + destrucción de casas
│   │   ├── characters.js        # personaje y animales
│   │   └── effects.js           # lluvia, polvo, relámpagos, oscuridad
│   ├── game/
│   │   ├── player.js            # carriles, salto, agacharse, vidas
│   │   ├── obstacles.js
│   │   ├── pickups.js           # botiquines y animales
│   │   ├── phases.js            # 3 escenarios × 3 fases, curva de dificultad
│   │   ├── shop.js              # tienda, mochila, puesto de abastecimiento
│   │   ├── economy.js           # dinero, bonos, localStorage
│   │   └── stats.js             # estadísticas y medalla
│   └── screens/
│       ├── title.js             # título + calibración
│       ├── tutorial.js
│       ├── shopScreen.js
│       ├── intro.js             # animación de entrada
│       ├── calm.js              # calma entre oleadas
│       ├── refuge.js            # subida + llegada al refugio
│       └── results.js           # estadísticas
├── content/
│   ├── tips.json                # datos "¿Sabías que…?" con fuente
│   ├── items.json               # artículos de la tienda
│   └── scenarios.json           # configuración de cada escenario
├── models/                      # face_landmarker.task
├── lib/                         # MediaPipe (JS + wasm) en local
├── assets/                      # sonidos
└── docs/                        # mockups
```

### Pantallas (máquina de estados)

```
TITLE → TUTORIAL → SHOP → INTRO → RUN(escenario 1) → CALM → RUN(escenario 2) → CALM → RUN(escenario 3) → REFUGE → RESULTS → TITLE
```

---

## 15. Reparto (4 integrantes)

| Rol | Responsable de | Archivos principales |
|---|---|---|
| **Visión** | Detección, calibración, umbrales, gestos en menús, modo debug | `vision/`, `screens/title.js`, `screens/tutorial.js` |
| **Motor / render** | Proyección 3D, escenarios, huaico, personaje, animales, efectos, modo noche | `render/`, `screens/intro.js`, `screens/refuge.js` |
| **Lógica de juego** | Fases, obstáculos, botiquines, animales, vidas, tienda, economía, estadísticas | `game/`, `screens/shopScreen.js`, `screens/calm.js`, `screens/results.js` |
| **Contenido + informe** | Datos de prevención con fuentes, textos, sonidos, informe `.docx`, pruebas con externos | `content/`, `assets/`, informe |

---

## 16. Esquema del informe (`.docx`)

1. **Problema:** poblaciones expuestas a huaicos en la temporada de lluvias y poca cultura de prevención (no tener mochila de emergencia, regresar durante la calma, correr por el cauce).
2. **Justificación:** el aprendizaje a través de un juego engancha más que un afiche. Controlarlo solo con la cabeza lo hace accesible para cualquiera, sin mando ni teclado.
3. **Solución:**
   - Diseño del juego: flujo, escenarios, tienda/mochila, calmas entre oleadas, refugio.
   - Cómo cada mecánica enseña algo real (tabla de §12).
   - Arquitectura web y pipeline de MediaPipe (landmarks, calibración, suavizado, umbrales).
   - Proyección 3D y render.
4. **Pruebas:** resultados con jugadores externos (calibración, falsos positivos, tiempo de reacción, qué aprendieron).
5. **Conclusiones y mejoras.**
6. **Fuentes:** INDECI, CENEPRED, SENAMHI.

---

## 17. Pendientes

- [x] Nombre final: **Huaico Rush**
- [x] Tecnología: **web** (HTML/JS + MediaPipe Face Landmarker)
- [x] Flujo, escenarios, tienda, calmas, animales y refugio definidos
- [x] **Prototipo de `headTracker.js` con calibración**: `js/vision/headTracker.js`, `js/vision/gestures.js`, página `prueba-cabeza.html` y pruebas en `tests/gestos.test.mjs` (`node tests/gestos.test.mjs`)
- [ ] Probar `prueba-cabeza.html` con cámara real y 3+ personas, y ajustar los umbrales de `js/config.js`
- [x] Lanzadores `iniciar.sh` / `iniciar.bat` y `descargar-mediapipe.sh` (copia offline de MediaPipe)
- [x] Diseños de las 7 pantallas en el lienzo de diseño (claude.ai)
- [x] Render del mockup portado a canvas (`js/render/escena.js`, `sprites.js`, `proyeccion.js`), jugable con cabeza o teclado en `index.html`
- [x] Obstáculos y colisiones en los 3 carriles, vidas, huaico que se acerca, reaparecer si te alcanza (`js/game/carrera.js`, pruebas en `tests/carrera.test.mjs`)
- [x] Botiquines, animales en fila + contador, HUD (`js/hud.js`) y estadísticas del escenario 1
- [ ] Probar el escenario 1 con cámara real y ajustar velocidades e intervalos (`CONFIG.juego.fases`)
- [x] Tienda inicial, mochila de 3 espacios, efectos de los 7 artículos y dinero guardado en `localStorage` (`js/game/tienda.js`, `articulos.js`, `economia.js`, `js/ui/`; pruebas en `tests/tienda.test.mjs`)
- [x] Calma entre oleadas (30 s, después de las fases 3 y 6): lodo que se desvanece, «¿Sabías que…?» a pantalla completa, puesto ×1,5, linterna asegurada antes de la noche, cuenta de 3 s y telón al cambiar de escenario; partida completa de 9 fases = 5:30
- [x] Transiciones: la intro se funde con la portada, fundido a negro entre pantallas
- [x] `servidor.py`: servidor local sin caché (los lanzadores lo usan)
- [x] Efectos de sonido sintetizados con Web Audio (`js/audio/sonidos.js`), sin archivos de audio; la tecla M o el botón de la portada los silencia
- [x] Música por escenario (`js/audio/musica.js` + `temas.js`, opciones en `prueba-musica.html`): barrio «Tensión de lluvia», carretera «Persecución», noche «Tormenta». Sube 6 % de tempo por fase, se apaga en la calma y en la pausa y vuelve con la cuenta de la oleada; la tecla M la silencia junto con los efectos
- [x] Escenarios 2 (carretera: río, cerro, barandas, atardecer) y 3 (noche: oscuridad, linterna, relámpagos), con auto varado, poste caído, charco de lodo (te frena; con botas no) y cables; tutorial con etiqueta la 1.ª vez de cada obstáculo
- [x] Intro animada (el aviso se rompe y baja el huaico), título, 3 escenas de entrada, subida a la zona segura (inclinar a la derecha; 2.ª oportunidad), refugio al amanecer y estadísticas con medalla (`js/ui/escenas.js`, `fondo.js`)
- [ ] Banco de datos de prevención con fuentes (`tips.json`)
- [ ] Ajustar precios, bonos y curva de dificultad tras probar
- [ ] Pruebas con al menos 3 personas externas al equipo
- [ ] Zip final `PC4_Nombre_Apellido.zip` (con `lib/` y `models/` ya descargados)
