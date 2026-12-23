import { action } from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { pluginUuid } from "../config/constants";
import { parseIsCoverVisible, parseIsTitleVisible, parsePlayPauseMode } from "../config/settings";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Alterna la reproducción o fuerza un estado. El modo fijo existe porque OpenDeck
// no envía a las multiacciones el estado deseado que sí envía Elgato.
// Muestra la portada y el título de la canción, salvo que se desactiven en los ajustes.
@action({ UUID: `${pluginUuid}.play-pause` })
export class PlayPauseAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "play";

	protected override execute(settings: JsonObject): Promise<void> {
		return this.services.client.playPause(parsePlayPauseMode(settings));
	}

	protected override buildView({ status, settings }: ViewContext): KeyView {
		const isPlaying = status.kind === "track" && status.isPlaying;
		const coverUrl = status.kind === "track" && parseIsCoverVisible(settings) ? status.coverUrl : null;
		const image = coverUrl === null ? null : this.services.coverCache.get(coverUrl);
		const cover = image === null ? undefined : { image, isDimmed: !isPlaying };
		const lines = status.kind === "track" && parseIsTitleVisible(settings) ? [status.title] : [];
		return isPlaying
			? { icon: "pause", iconColor: colors.accent, lines, cover }
			: { icon: "play", iconColor: colors.foreground, lines, cover };
	}
}
