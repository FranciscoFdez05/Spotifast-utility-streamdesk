// Dependencias compartidas que plugin.ts crea una vez e inyecta en cada acción.

import type { GlobalSettingsStore } from "../config/globalSettingsStore";
import type { MarqueeClock } from "../rendering/marqueeClock";
import type { CoverCache } from "../services/coverCache";
import type { PreviousTracks } from "../services/previousTracks";
import type { QueueStore } from "../services/queueStore";
import type { SpotifastClient } from "../services/spotifastClient";
import type { StatusPoller } from "../services/statusPoller";

export type PluginServices = {
	client: SpotifastClient;
	poller: StatusPoller;
	coverCache: CoverCache;
	queueStore: QueueStore;
	previousTracks: PreviousTracks;
	settingsStore: GlobalSettingsStore;
	marqueeClock: MarqueeClock;
	logError: (message: string) => void;
};
