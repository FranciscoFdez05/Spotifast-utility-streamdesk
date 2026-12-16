import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Muestra título y artista; al pulsar alterna la reproducción.
@action({ UUID: `${pluginUuid}.now-playing` })
export class NowPlayingAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "note";

	protected override execute(): Promise<void> {
		return this.services.client.playPause("toggle");
	}

	protected override buildView({ status }: ViewContext): KeyView {
		if (status.kind !== "track") {
			return { icon: "note", iconColor: colors.muted, lines: [] };
		}
		return {
			icon: status.isPlaying ? "note" : "pause",
			iconColor: status.isPlaying ? colors.accent : colors.muted,
			lines: [status.title, status.artists],
		};
	}
}
