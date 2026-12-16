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

// Límite que aplica el propio Spotifast al texto de play-search.
export const maxSearchLength = 200;

// OpenDeck guarda el perfil en disco cuando cambian sus imágenes: no conviene subir de 2 por segundo.
export const marqueeIntervalMs = 500;

export const errorLabelMs = 3_000;
