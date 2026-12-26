# Cambios

Las versiones anteriores a la 1.0.0 están en la [página de releases](https://github.com/FranciscoFdez05/Spotifast-utility-streamdesk/releases).

## 1.0.0

### Añadido

- Acción «Reiniciar canción»: devuelve la canción actual al principio con una sola pulsación. Se diferencia de «Anterior» en que nunca pasa a la canción anterior, aunque la canción acabe de empezar.
- El plugin incluye `THIRD-PARTY-NOTICES.txt`, con las licencias de las librerías e iconos que lleva dentro.
- La release incluye `SHA256SUMS`, para comprobar que el archivo se ha descargado bien.

### Corregido

- Con el desplazamiento de textos desactivado, un título de miles de caracteres dejaba bloqueadas todas las teclas. Ahora se recorta al momento.
- Si el perfil enviaba vacíos (`null`) los ajustes de una tecla, el plugin se cerraba. Ahora esa tecla usa los valores por defecto.
- Si no se podía escribir en la carpeta del plugin, este no llegaba a arrancar. Ahora guarda sus registros en la carpeta temporal de Windows y funciona con normalidad.

### Instalación

El archivo es el mismo para todos los equipos con Windows 10 u 11. Necesitas [Spotifast](https://spotifast.rocks) instalado y con la sesión iniciada.

1. Descarga `com.franciscofdez05.spotifast-utility-streamdesk.streamDeckPlugin`.
2. Instálalo según tu programa:
   - Elgato Stream Deck 7.1 o superior: haz doble clic en el archivo y confirma la instalación.
   - OpenDeck: abre **Plugins**, pulsa el botón de instalar desde archivo y elige el archivo descargado. Necesita [Node.js](https://nodejs.org) 20 o superior.
3. Busca la categoría **Spotifast Utility** en la lista de acciones y arrastra las que quieras a tus teclas.

Si ya tenías una versión anterior, instala esta encima: las acciones y los ajustes que ya usabas siguen siendo válidos.
