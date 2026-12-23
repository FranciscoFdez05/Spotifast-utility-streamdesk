import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

const visibleTracks = 3;

// Muestra los títulos de las tres canciones siguientes; al pulsar abre Spotifast.
@action({ UUID: `${pluginUuid}.queue-list` })
export class QueueListAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "queue";
	protected override readonly isQueueRequired = true;

	protected override execute(): Promise<void> {
		return this.services.client.open();
	}

	protected override buildView({ upcoming }: ViewContext): KeyView {
		if (upcoming === null || upcoming.length === 0) {
			const label = upcoming === null ? "Esperando" : "Cola vacía";
			return { icon: "queue", iconColor: colors.muted, lines: [label], lineColor: colors.muted };
		}
		return {
			icon: "queue",
			iconColor: colors.accent,
			lines: upcoming.slice(0, visibleTracks).map(({ title }, index) => `${index + 1}. ${title}`),
		};
	}
}
