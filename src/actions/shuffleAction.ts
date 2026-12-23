import { action } from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { pluginUuid } from "../config/constants";
import { parseShuffleMode } from "../config/settings";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Alterna el modo aleatorio o lo fija, para poder usarlo en multiacciones.
@action({ UUID: `${pluginUuid}.shuffle` })
export class ShuffleAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "shuffle";

	protected override execute(settings: JsonObject): Promise<void> {
		return this.services.client.setShuffle(parseShuffleMode(settings));
	}

	protected override buildView({ status }: ViewContext): KeyView {
		if (status.kind !== "track" || status.isShuffleOn === null) {
			return { icon: "shuffle", iconColor: colors.muted, lines: [] };
		}
		return status.isShuffleOn
			? { icon: "shuffle", iconColor: colors.accent, lines: ["Activado"] }
			: { icon: "shuffle", iconColor: colors.foreground, lines: ["Desactivado"] };
	}
}
