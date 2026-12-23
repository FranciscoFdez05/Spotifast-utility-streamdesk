import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Silencia Spotifast o recupera el volumen anterior.
@action({ UUID: `${pluginUuid}.mute` })
export class MuteAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "volume";

	protected override execute(): Promise<void> {
		return this.services.client.toggleMute();
	}

	protected override buildView({ status }: ViewContext): KeyView {
		if (status.kind !== "track" || status.volume === null) {
			return { icon: "volume", iconColor: colors.muted, lines: [] };
		}
		return status.volume === 0
			? { icon: "volumeOff", iconColor: colors.error, lines: ["Silencio"] }
			: { icon: "volume", iconColor: colors.foreground, lines: [`${status.volume} %`] };
	}
}
