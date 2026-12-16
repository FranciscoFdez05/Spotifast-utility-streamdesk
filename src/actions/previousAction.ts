import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Salta a la canción anterior.
@action({ UUID: `${pluginUuid}.previous` })
export class PreviousAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "previous";

	protected override execute(): Promise<void> {
		return this.services.client.previous();
	}

	protected override buildView(): KeyView {
		return { icon: "previous", iconColor: colors.foreground, lines: [] };
	}
}
