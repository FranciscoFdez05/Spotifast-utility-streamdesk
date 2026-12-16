import { action } from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { pluginUuid } from "../config/constants";
import { parsePlayPauseMode } from "../config/settings";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Alterna la reproducción o fuerza un estado. El modo fijo existe porque OpenDeck
// no envía a las multiacciones el estado deseado que sí envía Elgato.
@action({ UUID: `${pluginUuid}.play-pause` })
export class PlayPauseAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "play";

	protected override execute(settings: JsonObject): Promise<void> {
		return this.services.client.playPause(parsePlayPauseMode(settings));
	}

	protected override buildView({ status }: ViewContext): KeyView {
		const isPlaying = status.kind === "track" && status.isPlaying;
		return isPlaying
			? { icon: "pause", iconColor: colors.accent, lines: [] }
			: { icon: "play", iconColor: colors.foreground, lines: [] };
	}
}
