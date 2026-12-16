# Checklist de pruebas manuales

Ejecuta los dos bloques comunes en cada programa y, después, su bloque propio. Empieza con Spotifast abierto y una canción cargada.

## Teclas (en los dos programas)

- [ ] La categoría **Spotifast Utility** muestra diez acciones, todas con icono.
- [ ] **Play / Pausa** cambia la reproducción y el icono.
- [ ] **Siguiente** y **Anterior** cambian de canción.
- [ ] **Subir volumen** y **Bajar volumen** cambian el porcentaje de la tecla y el de Spotifast.
- [ ] **Me gusta** rellena el corazón y, al repetir, lo vacía.
- [ ] **Buscar y reproducir** reproduce el texto configurado.
- [ ] **Sonando ahora** muestra título y artista, y desplaza los textos largos.
- [ ] Un título con `&` o comillas se ve bien.
- [ ] Al cambiar algo desde Spotifast, las teclas se actualizan en unos segundos.
- [ ] Al cerrar Spotifast, las teclas muestran `Cerrado`; al pulsarlas aparece el aviso.
- [ ] **Abrir Spotifast** lo abre, y las teclas se recuperan en 30 segundos como mucho.
- [ ] Al reiniciar o quitar el plugin, el Spotifast que se abrió desde la tecla sigue abierto.

## Ajustes (en los dos programas)

- [ ] El panel muestra la ruta del ejecutable en uso.
- [ ] Una ruta inexistente muestra el error en el panel y `Sin ejecutable` en las teclas.
- [ ] Al vaciar la ruta, vuelve la detección automática.
- [ ] Los ajustes se conservan al cambiar de tecla y al reiniciar el programa.
- [ ] Desactivar **Desplazar** recorta los textos largos con puntos suspensivos.
- [ ] En una multiacción, **Pausar** deja la música en pausa aunque se ejecute dos veces.

## Solo Elgato Stream Deck

- [ ] El `.streamDeckPlugin` se instala con doble clic.
- [ ] **Me gusta** no aparece al editar una multiacción.
- [ ] El título que escribas en una tecla se ve encima de la imagen.

## Solo OpenDeck

- [ ] Con Node.js instalado, **Plugins** muestra el plugin sin aviso amarillo.
- [ ] El `.streamDeckPlugin` se instala desde archivo en **Plugins**.
- [ ] Las teclas siguen actualizándose con la ventana de OpenDeck oculta en la bandeja.
- [ ] Al recargar el plugin, las teclas se vuelven a dibujar.
- [ ] El archivo `%APPDATA%\opendeck\logs\plugins\com.franciscofdez05.spotifast-utility-streamdesk.sdPlugin.log` no contiene errores.

## Con dials (Stream Deck +)

- [ ] Girar cambia el volumen sin retraso acumulado, también con giros rápidos.
- [ ] Pulsar silencia y, al repetir, recupera el volumen.
- [ ] Tocar la pantalla alterna la reproducción.
- [ ] La pantalla muestra canción, porcentaje y barra.
