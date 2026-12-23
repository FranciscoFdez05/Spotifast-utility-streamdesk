// Valores fijos del plugin, reunidos aquí para no repartir números mágicos por el código.

export const pluginUuid = "com.franciscofdez05.spotifast-utility-streamdesk";

export const executableName = "spotifast.exe";

// Una llamada a la CLI tarda entre 0,1 y 0,3 s; 5 s deja margen con el equipo muy cargado.
export const commandTimeoutMs = 5_000;

export const defaultPollSeconds = 2;
export const minPollSeconds = 1;
export const maxPollSeconds = 60;
export const maxBackoffMs = 30_000;

// Spotifast encola los comandos y los aplica en su siguiente fotograma. El segundo
// refresco recoge los cambios que dependen de la red, como pasar de canción.
export const refreshAfterCommandMs = [250, 1_200];

export const defaultVolumeStep = 5;
export const minVolumeStep = 1;
export const maxVolumeStep = 100;

export const defaultSeekSeconds = 10;
export const maxSeekSeconds = 600;

export const maxQueuePosition = 10;

export const maxPreviousTracks = 50;
// Sin cambios de estado durante este tiempo, pueden haber sonado canciones que el plugin no ha visto.
export const historyGapMs = 30_000;

// Límite que aplica el propio Spotifast al texto de play-search.
export const maxSearchLength = 200;

// OpenDeck guarda el perfil en disco cuando cambian sus imágenes: no conviene subir de 2 por segundo.
export const marqueeIntervalMs = 500;

export const errorLabelMs = 3_000;

export const coverTimeoutMs = 10_000;
// Debe superar las portadas que caben a la vez en las teclas, o se descargarían en bucle.
export const coverCacheSize = 40;
export const coverRetryMs = 30_000;
// Las portadas de Spotify rondan los 100 KB; el límite solo evita enviar imágenes enormes a la tecla.
export const maxCoverBytes = 2_000_000;
