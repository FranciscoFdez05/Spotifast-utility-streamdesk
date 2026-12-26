import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Vuelve al principio de la canción actual, sin pasar nunca a la anterior.
@action({ UUID: `${pluginUuid}.restart` })
export class RestartAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "replay";

	protected override execute(): Promise<void> {
		return this.services.client.restart();
	}

	protected override buildView(): KeyView {
		return { icon: "replay", iconColor: colors.foreground, lines: [] };
	}
}
