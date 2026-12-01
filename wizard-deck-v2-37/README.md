# Credenciales interactivas Wizard

Presentación web estática para acompañar una conversación comercial por videollamada. No es una demo de las máquinas ni ejecuta procesos reales.

## Versiones

- **V1**: publicación pública 32, identificada como `copy-prune-01`.
- **V2.96**: El globo del hero reduce su fondo oscuro de `0.84` a `0.68` y su blur de `7px` a `4px`, dejando ver mejor el video sin cambiar copy, posición, contorno o legibilidad.
- **V2.95**: El cintillo de clientes del capítulo 05 deja de apilar etiqueta y marcas. `CLIENTES / EXPERIENCIA APLICADA` funciona como folio fijo a la izquierda y las once marcas continúan a la derecha; mobile conserva desplazamiento horizontal sin recortes.
- **V2.94**: Casos de éxito incorpora dos nuevas evidencias reales sin cruzar categorías: el recorrido de PS Promocionales vive en `01 / Adquisición → Sistema de captación` y Hustle Web en `02 / Conversión → APP + SITIO`. Ambos usan derivados MP4 web, poster propio, `contain` y carga contextual.
- **V2.93**: la promesa de capacidad instalada se convierte en globo de diálogo de Wizard: ocupa el cuadrante superior derecho del logo y la punta inferior izquierda lo conecta visualmente con la marca. En móvil mantiene esa relación sin cubrir el wordmark.
- **V2.92**: “Ver reel” aumenta su área óptica y táctil para funcionar como acción clara del hero. Conserva el mismo eje central, la jerarquía marca → promesa → reel y separación segura en desktop y mobile.
- **V2.91**: la señal “Instalamos sistemas de IA…” deja el capítulo 01 y ocupa su lugar correcto en el hero de portada, centrada entre el logo y “Ver reel”. Desktop y mobile conservan libres la marca, el video y el control de reproducción.
- **V2.90**: la vista Todos suma cinco iconos semánticos propios —prospección, decisión, flujo, recurrencia y creatividad— en el encabezado de sus cards. Cada señal hereda el color de su territorio, permanece accesoriamente oculta para lectores de pantalla y conserva el copy comercial completo. La hoja visual usa un nombre de versión propio para impedir que el CDN mezcle el HTML nuevo con CSS histórico.
- **V2.89**: el cintillo de marcas elimina contador e instrucción redundantes. Conserva únicamente “CLIENTES / EXPERIENCIA APLICADA” y centra título y logos en un solo eje responsive.
- **V2.88**: la pestaña Todos identifica sus cinco cards como Adquisición, Conversión, Operación, Fidelización y Creatividad. Sus highlights hablan desde beneficios comerciales concretos y capacidad instalada, sin publicar porcentajes pendientes de evidencia.
- **V2.87**: WITH(IN) usa el logotipo blanco transparente suministrado por dirección en el cintillo, recap y expedientes. El activo anterior permanece local como respaldo y no se alteran relaciones, filtros o evidencia.
- **V2.86**: el rail único de clientes gana altura óptica y cajas de logo reales; las once marcas se contienen por completo en desktop, pantalla corta y mobile. En pantallas horizontales bajas, los rótulos periféricos se ocultan para proteger la escala de las marcas sin tocar filtros, casos o videos.
- **V2.85**: el capítulo 01 incorpora una señal compacta sobre la capacidad instalada; el 02 habla desde nueve sectores empresariales; el dossier de fundadores añade los LinkedIn suministrados por dirección; y Casos de éxito asigna un color a cada territorio y reúne once marcas en un solo cintillo inferior. Los filtros, expedientes y tres videos de evidencia permanecen intactos.
- **V2.84**: el recap de cinco territorios vuelve a ser la vista `Todos` dentro de un sistema filtrable. Adquisición, Conversión, Operación, Fidelización y Creatividad abren tres expedientes con su visor 16:9 para foto o video; los recorridos ya aprobados se reproducen en su categoría y los visores pendientes siguen rotulados con honestidad. Las experiencias V2.81 y original permanecen recuperables.
- **V2.83**: el recap activo del slide 05 aumenta la escala de descripciones, highlights, etiquetas y remate editorial; los contenedores de logos crecen en desktop, pantalla corta y mobile. La retícula `3 + 2`, el orden vertical móvil, los copys, las marcas y las dos versiones históricas permanecen intactos.
- **V2.82**: el slide 05 sustituye filtros y expedientes como primera lectura por cinco territorios de valor: conseguir, convertir, fidelizar, operar y crear con mayor capacidad. Desktop usa una arquitectura conectada `3 + 2`; mobile conserva la secuencia vertical dentro del capítulo. Las experiencias V2.81 y original siguen completas y recuperables mediante `caseExperience.activeVersion` o `?cases=achievements` / `?cases=original`. Las cifras `490`, `≈600` y `≈30` permanecen en la fuente de datos como evidencia `[PENDIENTE]`, pero no aparecen públicamente hasta corroborar fuente, periodo y método.
- **V2.81**: el slide 06 recupera la geometría estable de V2.78: ficha y visor vuelven a tener superficies separadas, los videos usan `contain` con una reserva vertical moderada y dejan de encimarse con el copy. No cambia contenido, orden, fuentes, reproducción bajo demanda ni ningún otro slide.
- **V2.80**: revisión de entrega a cliente. Protege la lectura completa del slide 04 en ventanas horizontales bajas, corrige la caja tipográfica de los nombres de producto y valida las ocho paradas, todos los filtros, imágenes, descargas, biografías, reel y once videos en desktop, laptop corto y mobile. Los títulos del recorrido permanecen sólidos; `WIZARD.` y el cierre conservan los momentos outline aprobados. Sólo la portada precarga video: los demás fondos, casos, productos y reel cargan cuando entran a escena o después de una acción. Pulse, Agent y Squad usan derivados web `1280×720` para reducir el tiempo de inicio en el CDN sin alterar duración, proporción o contenido.
- **V2.79**: los once videos de Productos usan su proporción real: el visor termina exactamente con la imagen, no introduce bandas arriba o abajo y no recorta ni deforma interfaces. En escritorio la ficha se integra al borde izquierdo mediante un gradiente; en mobile continúa inmediatamente debajo del video.
- **V2.78**: el recap “Todos” de casos de éxito adopta el sistema visual del slide 04: familias verde, cyan y morada, módulos de KPI con mayor contraste y una franja de evidencia para las marcas. Las cifras, categorías y expedientes detallados permanecen intactos.
- **V2.77**: el recorrido actual de Hustle se reasigna a Fidelización → Sistema de membresía; Conversión → APP + SITIO conserva su expediente y queda preparado para recibir la evidencia correcta. La nomenclatura visible de Hustle se normaliza como “APP + SITIO”.

## Cómo abrirla

Desde la raíz del repositorio:

```bash
python3 -m http.server 4173 --directory credenciales
```

Luego visita `http://127.0.0.1:4173/`.

También puede abrirse `index.html` directamente, pero un servidor estático reproduce mejor el entorno de publicación.

## Dónde editar

- Narrativa, manifiesto del equipo, flujo y composición de las ocho paradas: `index.html`.
- Industrias, máquinas, videos por producto y URL de contacto: `data.js`.
- Interacciones y estado: `script.js`.
- Tokens visuales, layouts, responsive y movimiento: `styles.css`, en especial las variables de `:root`.

La lista `products` de `data.js` alimenta el catálogo del capítulo 05. Incluye once productos agrupados como Entrada —Pulse, Sprint, Core y Agent—, Operación —Squad, Vault, Arkana, Clone U y Coach— y Fidelización —Nexus y Connect—. Nexus conserva un tratamiento negro dentro del cierre del proceso; Connect mantiene el acento morado de Fidelización. Arkana usa un monograma temporal porque todavía no se proporcionó un icono oficial. No dupliques esas descripciones en otro archivo.

La lista `productVideos` declara una ranura para cada una de las once máquinas. Ya no existe una videoteca independiente: al elegir una máquina, su ficha se convierte en un hero con nombre, descripción y el video correspondiente como evidencia principal. Los once productos tienen MP4 real en `assets/products/`; cada video corre silenciado, en loop, con `playsinline`, `preload="none"`, carga al activar la máquina, pausa fuera de escena y fallback bajo movimiento reducido.

Agent añade una ficha-enlace con una esfera mágica construida en CSS. Abre el demo externo `https://themagicorb.netlify.app/` en otra pestaña con `noopener noreferrer`; el MP4 del producto sigue siendo el elemento visual principal y el vínculo también funciona con teclado.

## Assets oficiales utilizados

- `assets/wizard-logo.png` — firma horizontal web de `https://www.wizard-ai.mx/assets/wiz-logo-Xd9NoMb2.png`, verificada contra el máster suministrado `Logo_Wizard_final nvo.png` (10,000 × 3,503 px). Se conserva la versión web de 1,920 × 672 px para evitar decodificar un lienzo de 35 MP en cada vista.
- `assets/cover/astronaut-robot-booth.mp4` — video 1920×1080, 9.96 s y 5.5 MB suministrado directamente por Wizard para la portada. Presenta al astronauta y al robot completos, corre en loop silencioso sólo mientras la portada está visible y conserva el primer cuadro bajo movimiento reducido.
- `assets/cover/wizard-reel-1027.m4v` — reel de 56.67 s suministrado directamente por Wizard. La fuente HEVC / AAC se convirtió a H.264 / AAC `640×360` con fast-start para compatibilidad web. La pieza conserva su pista sonora y pesa aproximadamente 15 MB, lo que mantiene el paquete completo bajo los límites de archivo y despliegue de Sites. Sólo se reproduce con sonido después de que la persona activa “Ver reel”. SHA-256: `fa6af25c86a86152d3ebb321f9103a8ad7f376a73992981b3b741e9478c40566`.
- `assets/brand/wizard-mascot-clouds.png` — copia byte a byte del original suministrado `Cerebro mago entre nubes brillantes.png` (1,254 × 1,254 px). Se usa como firma narrativa en “Somos Wizard”.
- `assets/icons/*.svg` — diez iconos oficiales recuperados de `https://www.wizard-ai.mx/icons/`.
- `assets/robot-cumbia.mp4` — video 1920×1080 y 8 s suministrado directamente por Wizard para el capítulo de la revolución de la IA; corre en loop silencioso, se pausa fuera de escena y respeta la preferencia de reducir movimiento.
- `assets/astronaut-haircut.mp4` — video 1920×1080 suministrado por Wizard para el capítulo 02; se integra en el campo izquierdo, se funde hacia la cuadrícula y corre sin audio solo mientras la escena está visible.
- `assets/wizard-kinetic-sculpture.mp4` — video 1920×1080, 8 s y 2.9 MB suministrado por Wizard para “Somos Wizard”; presenta una escultura cinética abstracta como atmósfera de fondo, con overlay editorial, loop silencioso y pausa fuera de escena. SHA-256: `1d55b0cb5a913345e0e13958626643a4b485ef2aa9899bb0493ee7fd75a1462f`.
- `assets/cases/kinetic-machine-background.mp4` — recurso histórico suministrado para el capítulo 05. Desde V2.72 se conserva únicamente como fuente reversible: ya no se carga en el DOM ni se distribuye en la publicación activa.
- `assets/cases/joe-and-the-juice-logo.png` y `assets/cases/colegio-nuevo-kankuun-logo.png` — originales suministrados directamente por Wizard para los casos Grupo Dinar y Colegio Nuevo Kankuun; se muestran a color porque su identidad depende de fondo, forma y paleta propios.
- `assets/cases/xpress-brands-tight.png` — derivado web del logo aprobado de Xpress Brands. Sólo elimina el aire transparente del lienzo original; no modifica proporción, trazo, color ni composición del logo.
- `assets/cases/ps-promocionales-official.png` — derivado web del máster oficial suministrado de PS Promocionales. Sólo recorta el lienzo transparente y reduce la resolución a `1600 × 483`; conserva símbolo, wordmark, firma, proporción y color. SHA-256: `b09abc559d368d8420dc3c7abe0bad762e8e39248ea4d941894969cfcc5ecacf`.
- `assets/wizard-cables.mp4` — recurso histórico del capítulo 03; permanece en el paquete para reversión, pero ya no se carga en la secuencia publicada.
- `assets/applications-business-ads.mp4` — recurso histórico de la V2 inicial; permanece en el paquete pero ya no se carga en la secuencia actual.
- `assets/robot-microchip-cereal.mp4` — video 1920×1080 suministrado por Wizard para el capítulo 04; ocupa el canvas completo detrás de la cadena operativa y corre en loop silencioso sólo mientras la escena está visible.
- `assets/products/arkana-product-demo.mp4` — video 1914×914 y 134.90 s suministrado por Wizard para Arkana; optimizado a H.264 High / 30 fps, sin pista de audio y con `faststart` para reproducción web.
- `assets/products/agent-orb.mp4` — video 1914×914 y 110.70 s suministrado por Wizard para Agent / The Orb; optimizado a H.264 High / 30 fps, sin pista de audio y con `faststart` para reproducción web.
- `assets/products/vault.mp4` — video suministrado directamente por Wizard para Vault; ocupa el mismo stage responsive de los demás productos y corre silenciado sólo mientras la máquina está activa. SHA-256: `f01dacf358b42a4ec97bf0498fe0a3eebd051a96406014a3579758182177de41`.
- `assets/team-pixel-icons.svg` — sprite local de doce símbolos 8-bit para las especialidades del equipo; hereda el color del sistema y no necesita una librería de iconos.
- `assets/outro/wizard-future-robot.mp4` — video 1920×1080 suministrado por Wizard y reutilizado del cierre aprobado de Digital Stories; ocupa el epílogo a sangre, corre silenciado sólo mientras la escena está visible y se detiene bajo movimiento reducido.

El PSD `Logo_Wizard - copia.psd` se conserva como fuente maestra externa y no se sirve en el navegador. Los archivos utilizados mantienen proporciones, colores y composición originales; no se redibujaron ni recolorearon. Xpress Brands usa un derivado recortado sólo al borde útil de su transparencia para evitar que el lienzo vacío reduzca la marca dentro de la card.

## Portada cinematográfica

- El video ocupa el lienzo completo en escritorio; en móvil se contiene sobre negro para conservar simultáneamente al astronauta y al robot.
- La firma Wizard vive en la reserva inferior y los rieles `00 / WIZARD`, `AGENCIA DE IA APLICADA` y `CREATIVIDAD · IA · CÓDIGO` permanecen como HTML/CSS.
- No hay canvas ni interacción paralela en la portada. `IntersectionObserver` y `visibilitychange` pausan el video fuera de escena; `prefers-reduced-motion: reduce` conserva el primer cuadro.
- `assets/vendor/tubes1.min.js` y su aviso de licencia permanecen como recurso histórico no cargado; ver `THIRD_PARTY_NOTICES.md`.

## Títulos editoriales

- Los títulos de las siete paradas posteriores a portada se presentan como `h1`/`h2` o proposición final HTML con el sistema tipográfico del deck. Durante el recorrido usan contraste sólido blanco / verde Wizard; únicamente “CONJURE” conserva outline en el epílogo.
- No requieren canvas, textura, hover, clic ni movimiento para leerse.
- La jerarquía depende únicamente de escala, peso, color y composición responsive.

## Referencias editoriales no servidas

Los archivos conservados en `assets/social/` y `assets/editorial/` documentan las referencias creativas entregadas por Wizard, pero no se cargan en el DOM ni se muestran como fondos, recortes o slides.

Su lenguaje visual se tradujo a sistemas nativos HTML/CSS: reactor de señales, campo de industrias, bus de capacidades, ruta de sistema, cadena de proceso, topología de máquinas y cierre conversacional. Así cada composición responde al viewport y ningún mensaje depende de un encuadre fijo dentro de un JPEG.

## Qué es ilustrativo

- Los recursos gráficos de revolución, industrias, capacidades, proceso, fuga, topología y cierre son composiciones conceptuales en HTML/CSS.
- La cadena del capítulo 04 muestra momentos y acciones posibles como explicación editorial. No representa una automatización ya configurada.
- No hay IA, scraping, mailing, CRM, ERP, envío de correo ni WhatsApp operando detrás de la presentación.
- Las once máquinas muestran video real suministrado por Wizard; ninguna ranura del catálogo conserva un placeholder simulado.

## Controles

- Portada: muestra la película de astronauta + robot con firma Wizard y rieles técnicos; la cabecera completa está visible desde este momento y declara la portada como `00`. “Ver reel” abre un reproductor nativo con audio sólo después del clic, pausa el loop de fondo y lo restablece al cerrar. Con movimiento reducido, el video de fondo conserva su primer cuadro y la apertura del reproductor no anima el panel.
- Tracker segmentado 00–07, lectura compacta de posición y Anterior/Siguiente comparten la cabecera; la antigua hilera horizontal, los accesos directos y los controles flotantes fueron retirados.
- Controles Anterior / Siguiente en cabecera: recorren ocho paradas semánticas —portada `00` + capítulos `01–07`—; cada clic muestra un capítulo completo y el total no cambia con el viewport. Los enlaces profundos se realinean después de construir el contenido dinámico.
- Secuencia visual: portada oscura y siete capítulos compactos; cada parada conserva una función narrativa distinta.
- Las escenas claras usan gris mineral `#D7DAD4` para que el verde eléctrico conserve contraste durante la videollamada; negro, blanco, verde y cian se asignan por jerarquía y estado, no como decoración.
- Catálogo: clic/toque y flechas cuando el selector tiene foco.
- Selector de máquinas: número, nombre y descriptor mantienen tamaño legible; el descriptor puede ocupar dos líneas y nunca se reemplaza por elipsis.
- Capítulo 03: los doce oficios incluyen icono 8-bit; hover y foco amplían la especialidad sin abrir otra interfaz. En móvil no se aplica escala.
- Capítulo 04: Generación, Análisis, Automatización, Interacción y Desarrollo aparecen una sola vez como cinco motores en una banda compacta; debajo, Entrada → Operación → Fidelización explican los tres momentos del negocio.
- Capítulo 05: el selector horizontal cambia un único hero de producto; cada máquina concentra su futuro video, icono, nombre, descripción y relación operativa. El catálogo y la evidencia audiovisual ocupan toda la altura restante, sin footer secundario.
- Cues de conversación: integrados en cada composición; no existen slides de guion duplicados, acordeones ni menús desplegables.
- Capítulo 07: una película full-bleed, headline sólido–outline y firma Wizard cierran con “Let’s conjure the future”. PDF y Markdown comparten una barra inferior con acciones diferenciadas en verde y cian.
- Movimiento: respeta `prefers-reduced-motion`.

## Publicación

El sitio se entrega como publicación estática versionada. La V1 permanece recuperable como versión pública 32 y la V2 se publica como una versión nueva del mismo Site.

## V2.46 · Copy comercial, fundadores y secuencia

- El slide 02 presenta la IA como una transformación transversal a industrias y profesiones, con un remate orientado a la adopción.
- El slide 03 incorpora un dossier accesible de Eduardo Miller y Emilio Miller: botón discreto, retratos aprobados, biografías editoriales, cierre por botón, fondo o Escape y composición responsive.
- El manifiesto se concentra en entender el negocio, reinventar adquisición / operación / relación comercial y construir sistemas inteligentes que conecten, automaticen y conviertan datos en decisiones.
- El slide 04 conserva una sola pantalla e integra 24 aplicaciones concretas —ocho por momento— con una promesa comercial visible para Conseguir clientes, Atender y operar y Hacer que regresen.
- Casos de éxito pasa a ser el capítulo 05 y Productos Wizard el capítulo 06. El epílogo sigue siendo la parada 07.
- Las descargas del epílogo reducen altura y opacidad para dejar visible la película sin perder área táctil.

## V2.47 · Marco técnico compartido

- El capítulo 04 recupera el mismo perímetro técnico de los demás slides: líneas verticales, remates de esquina y señales verdes, sin cambiar su video full-bleed ni la composición del proceso.
- El capítulo 07 conserva el video a sangre y dibuja el mismo marco a la altura de los gutters del deck; el overlay no reduce, recorta ni intercepta el contenido o las descargas.
- En móvil se compactan los remates de esquina y se conserva el encuadre completo, sin overflow horizontal.

## V2.48 · Acceso a biografías bajo la firma

- “Ver bio” deja de interrumpir el párrafo de experiencia y se integra al bloque visual del maguito de Wizard.
- El botón queda centrado bajo la nube en escritorio y móvil; conserva el mismo diálogo nativo, navegación por teclado y retorno de foco.

## V2.49 · Escultura cinética en Somos Wizard

- El capítulo 03 sustituye el video de cables por la escultura cinética abstracta suministrada por Wizard.
- El nuevo MP4 mantiene el mismo mecanismo: `autoplay` silencioso, loop, reproducción inline, pausa fuera de escena y video `cover` dentro del frame.
- La composición, el manifiesto, el equipo, el maguito y el acceso a biografías no cambian.

## V2.50 · Campo completo y firma mágica

- La escultura cinética ocupa todo el ancho del viewport detrás del frame técnico; se eliminan los márgenes y paneles grises del capítulo 03.
- El velo se aligera y el video gana brillo y escala para recuperar presencia sin sacrificar la lectura del manifiesto o del equipo.
- “WIZARD.” usa outline verde y diez destellos CSS con el ritmo de Encuesta Wizard. Bajo `prefers-reduced-motion` los destellos desaparecen y el rótulo permanece legible y estático.

## V2.51 · Beneficios que se leen de un vistazo

- Las 24 aplicaciones del capítulo 04 pasan de oraciones explicativas a highlights comerciales de dos a cuatro palabras.
- Las promesas de cada momento conservan el beneficio: más oportunidades, más control y mayor recurrencia.
- Se elimina “11 máquinas Wizard para la era post digital” del proceso y de la etiqueta accesible de Productos Wizard.

## V2.52 · Sparkles dinámicos en “Wizard.”

- El capítulo 03 retira el outline y los destellos fijos de la palabra-marca: “Wizard.” vuelve a usar relleno verde Wizard sólido.
- Diez estrellas SVG de cuatro puntas aparecen en posiciones, escalas y colores variables alrededor del rótulo. El pulso de `0.8 s` y la renovación aleatoria cada `5–15 s` reproducen el comportamiento del componente `SparklesText` suministrado.
- La referencia React / Framer Motion se adaptó al stack estático existente con HTML, CSS y JavaScript nativos; no se añadió una segunda arquitectura, dependencia de runtime ni proceso de build.
- La animación sólo corre mientras el capítulo 03 está activo. Bajo `prefers-reduced-motion` se eliminan las estrellas y permanece el texto estático, sólido y legible.

## V2.53 · “Wizard.” en outline verde

- La palabra-marca conserva el campo dinámico de diez destellos, pero cambia su relleno sólido por un contorno verde canónico con interior transparente, siguiendo la referencia visual suministrada.
- El trazo mide hasta `1.75 px` en escritorio y se fija en `1 px` en móvil para conservar definición; un halo muy corto evita que el contorno se pierda sobre el video.
- Si el navegador no soporta `text-stroke`, el fallback mantiene “Wizard.” en verde sólido. Movimiento reducido conserva el outline y elimina únicamente los destellos.

## V2.54 · Cards de proceso sin espacio muerto

- Las tres cards del capítulo 04 dejan de estirarse hasta llenar el alto disponible y pasan a medir únicamente lo que ocupan encabezado, título, promesa y ocho beneficios.
- Se elimina la fila flexible heredada que expandía la promesa y empujaba los beneficios al fondo. En escritorio las tres cards conservan altura idéntica y una separación breve de lectura; en móvil se restaura la retícula lateral compacta sin huecos inferiores.
- No cambia el copy, el video, los colores de etapa, la línea de continuidad ni la densidad tipográfica.

## V2.55 · Video completo en el cierre

- El video del capítulo 07 deja de pertenecer al contenedor de contenido y pasa a ser una capa directa del slide, igual que el fondo audiovisual del capítulo 04.
- La película cubre todo el ancho y alto disponible con `object-fit: cover`; el velo, el marco técnico, la firma y las descargas viven en capas independientes por encima.
- En movimiento reducido el video conserva el cuadro inicial a pantalla completa. La navegación, el copy y los destinos de PDF / Markdown no cambian.

## V2.56 · Slide 02 sin rótulo redundante

- Se elimina “9 profesiones · operación conectada” del bloque de copy.
- El título, el párrafo y el mapa de nueve profesiones permanecen intactos; el espacio recuperado mejora la lectura sin cambiar la composición responsive.

## V2.57 · Cards de proceso con mejor ritmo

- Las tres cards del capítulo 04 ganan separación entre encabezado, título, promesa y lista de beneficios.
- Los 24 beneficios suben ligeramente de tamaño y reciben más aire vertical sin volver a introducir paneles estirados o espacio muerto.
- La retícula móvil conserva las dos columnas internas y adapta el mismo ritmo a pantallas altas y cortas sin eliminar contenido.

## V2.58 · Slide 01 sin rótulos accesorios

- Se retira la fila “Voz / Imagen / Datos / Operación” del capítulo 01.
- Titular, contexto, pregunta y video permanecen intactos; la columna editorial termina directamente en la pregunta principal.

## V2.59 · Vault con video real

- Vault sustituye su estado “Video en preparación” por el MP4 aprobado suministrado por Wizard.
- El video conserva el stage responsive de los otros diez productos: encuadre completo, reproducción silenciosa en loop, pausa fuera de escena y fallback bajo movimiento reducido.
- El catálogo audiovisual queda completo: once máquinas, once videos reales y ningún placeholder de producto.

## V2.60 · Casos como muro de logros

- La nueva variante se activa con `caseExperience.activeVersion: "achievements"`; cambiarla a `"original"` restaura el selector anterior sin eliminar código, contenido, estilos ni assets.
- `caseAchievements` centraliza cliente, categoría, valor, unidad, descripciones, logo, evidencia, tipo, validación, visibilidad, featured y orden.
- La vista pública exige `visible: true` y `validationState: "verified"`. Las cifras `490`, `≈600` y `≈30` permanecen en borrador oculto hasta contar con evidencia corroborada.
- “Todos” muestra seis señales en `3 × 2`; cada filtro revela tres logros verificados. En móvil, filtros y cards usan navegación horizontal contenida.

## V2.64 · Logos de cliente con escala óptica común

- Xpress Brands deja de usar un lienzo `1000 × 666` con gran margen interno y carga un derivado `580 × 230` ajustado al área útil; el logo se vuelve legible sin deformarse ni invadir el nombre del cliente.
- Joe & The Juice y Colegio Nuevo Kankuun usan los originales suministrados y conservan color. Sus fondos y contornos ya no pasan por el filtro monocromático que los convertía en bloques blancos o reducía su identidad.
- La caja de logos crece de forma contenida para todas las marcas y mantiene proporción, alineación, separación y responsive. Grupo Dinar reserva un ancho mayor para sus dos marcas; los logos individuales conservan el mismo eje visual.
