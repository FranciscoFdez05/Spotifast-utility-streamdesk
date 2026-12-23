import { action } from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { pluginUuid } from "../config/constants";
import { parseIsTitleVisible, parseQueuePosition } from "../config/settings";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Muestra una canción de la cola según su posición; al pulsar salta hasta ella.
@action({ UUID: `${pluginUuid}.queue-track` })
export class QueueTrackAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "queue";
	protected override readonly isQueueRequired = true;

	// Avanza canción a canción porque reproducirla directamente haría perder la cola.
	protected override async execute(settings: JsonObject): Promise<void> {
		for (let step = 0; step < parseQueuePosition(settings); step++) {
			await this.services.client.next();
		}
	}

	protected override buildView({ upcoming, settings }: ViewContext): KeyView {
		const position = parseQueuePosition(settings);
		const item = upcoming?.[position - 1];
		if (item === undefined) {
			const label = upcoming === null ? "Esperando" : "Sin canción";
			return { icon: "queue", iconColor: colors.muted, lines: [label], lineColor: colors.muted };
		}

		const image = item.coverUrl === null ? null : this.services.coverCache.get(item.coverUrl);
		if (image === null) {
			return { icon: "queue", iconColor: colors.accent, lines: [item.title, item.artists] };
		}
		return {
			icon: "queue",
			iconColor: colors.accent,
			lines: parseIsTitleVisible(settings) ? [item.title] : [],
			cover: { image, isDimmed: false, tag: String(position) },
		};
	}
}
