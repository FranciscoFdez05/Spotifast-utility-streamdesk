import { action } from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { pluginUuid } from "../config/constants";
import { parseRepeatMode } from "../config/settings";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { RepeatState } from "../services/playerStatus";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

const stateViews: Record<RepeatState, KeyView> = {
	off: { icon: "repeat", iconColor: colors.foreground, lines: ["No repetir"] },
	context: { icon: "repeat", iconColor: colors.accent, lines: ["Lista"] },
	track: { icon: "repeatOne", iconColor: colors.accent, lines: ["Canción"] },
};

// Recorre los modos de repetición o fija uno, para poder usarlo en multiacciones.
@action({ UUID: `${pluginUuid}.repeat` })
export class RepeatAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "repeat";

	protected override execute(settings: JsonObject): Promise<void> {
		return this.services.client.setRepeat(parseRepeatMode(settings));
	}

	protected override buildView({ status }: ViewContext): KeyView {
		if (status.kind !== "track" || status.repeat === null) {
			return { icon: "repeat", iconColor: colors.muted, lines: [] };
		}
		return stateViews[status.repeat];
	}
}
