import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Abre Spotifast, o trae su ventana al frente si ya estaba abierto.
@action({ UUID: `${pluginUuid}.open` })
export class OpenAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "open";
	protected override readonly isStatusRequired = false;

	protected override execute(): Promise<void> {
		return this.services.client.open();
	}

	protected override buildView(): KeyView {
		return { icon: "open", iconColor: colors.foreground, lines: [] };
	}
}
