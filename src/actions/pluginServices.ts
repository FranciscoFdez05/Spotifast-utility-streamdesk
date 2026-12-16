// Dependencias compartidas que plugin.ts crea una vez e inyecta en cada acción.

import type { GlobalSettingsStore } from "../config/globalSettingsStore";
import type { MarqueeClock } from "../rendering/marqueeClock";
import type { SpotifastClient } from "../services/spotifastClient";
import type { StatusPoller } from "../services/statusPoller";

export type PluginServices = {
	client: SpotifastClient;
	poller: StatusPoller;
	settingsStore: GlobalSettingsStore;
	marqueeClock: MarqueeClock;
	logError: (message: string) => void;
};
