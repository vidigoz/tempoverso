# Burgo de las Crónicas

Mundo virtual medieval en pixel art para la audiencia de **VidigozTV**. Cada persona crea su personaje, recorre el burgo, lee crónicas en la Biblioteca, charla en la Taberna, vota en el Juicio del Pueblo y visita la Arcade del Sr. Milton.

Todo está escrito en HTML, CSS y JavaScript puro, sin frameworks ni paso de compilación.

---

## 1. Arrancar en VSCode (modo local, sin servidor)

1. Abre la carpeta en VSCode. Te va a sugerir instalar las extensiones recomendadas (Live Server, entre otras).
2. Elige una de estas dos opciones:
   - Clic derecho en `index.html` → **Open with Live Server**.
   - O en la terminal: `npm install` y luego `npm run dev`. Abre http://localhost:5173
3. Listo: el juego corre en **modo local**. Todo se guarda en tu navegador.

### Probar el multijugador en tu propia máquina
Abre una segunda pestaña con `http://localhost:5173/?jugador=2`. Esa pestaña tiene su propio personaje y las dos se ven caminar, chatear y oír la campana. Puedes abrir `?jugador=3` y así seguir. También tienes la configuración "Jugador 2" en el panel de depuración de VSCode.

> En modo local tú eres administrador. Desde el cadalso puedes ordenar ejecuciones y pasar al siguiente reo para probar.

---

## 2. Ponerlo en línea (multijugador real)

### a) Supabase: base de datos, tiempo real y usuarios
1. Crea una cuenta y un proyecto en https://supabase.com. El plan gratis alcanza para empezar.
2. **Authentication → Sign In / Providers → Anonymous Sign-ins → actívalo.** Cada visitante entra con una cuenta anónima, sin registrarse.
3. **SQL Editor →** pega el contenido de `supabase/schema.sql` → **Run**.
4. **Project Settings → API:** copia la *Project URL* y la *anon public key* en `config.js`.
5. Abre el juego, presiona F12 y busca en la consola `Tu id de usuario es: ...`. Hazte administrador en el SQL Editor:
   ```sql
   insert into public.admins (user_id) values ('PEGA-TU-ID');
   ```

### b) Netlify: publicar la página
- **Rápido:** arrastra la carpeta completa a https://app.netlify.com/drop
- **Con Git:** sube el proyecto a GitHub, conéctalo en Netlify y deja vacíos *build command* y *publish directory* (ya vienen en `netlify.toml`).

---

## 3. Estructura

```
index.html          La página: barra, mundo, paneles (creador, taberna, cadalso, arcade…)
config.js           Modo local o Supabase
data/contenido.js   ✏️  Historias, reos del Juicio y cartuchos de la Arcade
js/backend.js       Capa de servidor (local o Supabase), misma interfaz para ambos
js/art.js           Motor de pixel art: retrato, figura de cuerpo entero y sprite que camina
js/world.js         El mapa: calles, río, edificios, utilería, aldeanos y animales
js/game.js          El juego: movimiento, cámara, día/noche, cadalso, campana, chat, creador
supabase/schema.sql Tablas y reglas de seguridad
docs/LORE.md        La biblia del burgo: lugares, personajes y lore
```

## 4. Cambios comunes

| Quiero… | Dónde |
|---|---|
| Agregar una historia a la Biblioteca | `data/contenido.js` → `historias` |
| Poner un nuevo reo en el Juicio | `data/contenido.js` → `reos` (el aspecto usa los mismos campos que el creador) |
| Nombrar un cartucho de la Arcade | `data/contenido.js` → `cartuchos` |
| Cambiar frases o rutas de un aldeano | `js/world.js` → `NPCS` |
| Mover o agregar un edificio | `js/world.js` → `BUILD` y `ROADS` |
| Nueva prenda, peinado o accesorio | `js/art.js` → `OPTS` y las funciones `draw` (retrato y figura) y `sprite` |
| Cambiar los pregones y bandos | `index.html` → panel `ovTab` |

**Campos de aspecto (`L`)**: `fs` forma de cara, `sk` piel, `ey` ojos, `ec` color de ojos, `eh`/`es` altura y separación de ojos, `br` cejas, `no` nariz, `mo` boca, `mh` altura de boca, `ha` peinado, `hc` color de pelo, `be` barba, `mk` marcas (lista), `hat` sombrero, `to` prenda, `tc` color de prenda, `pc` calzas, `sh` calzado, `shc` cuero, `ca` capa, `cc` color de capa, `ac` accesorio. Los números son el índice en las listas de `OPTS` y las paletas de `art.js`.

## 5. Límites conocidos y siguientes pasos

- **Escala:** la presencia en tiempo real de Supabase va bien para decenas de jugadores a la vez. Si el burgo crece a cientos, conviene un servidor de juego dedicado como Colyseus, que permite salas por zona.
- **Login con Facebook:** Supabase lo trae en *Authentication → Providers → Facebook*. Hoy se entra como anónimo.
- **Moderación:** los administradores ya pueden borrar mensajes de la taberna. Faltan silenciar jugadores y un filtro de palabras.
- **Posada de la Rosa (+18):** sigue cerrada hasta tener verificación de edad real y moderación.
- **Minijuegos de la Arcade:** cada cartucho puede abrir su propio juego en un panel o en un `iframe`.
