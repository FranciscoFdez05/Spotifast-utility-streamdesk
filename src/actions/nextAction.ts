import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Salta a la canción siguiente.
@action({ UUID: `${pluginUuid}.next` })
export class NextAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "next";

	protected override execute(): Promise<void> {
		return this.services.client.next();
	}

	protected override buildView(): KeyView {
		return { icon: "next", iconColor: colors.foreground, lines: [] };
	}
}
