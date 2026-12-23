import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import type { IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { buildSkipView } from "./skipView";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Vuelve a la canción anterior. De fondo muestra su portada, salvo que se desactive en los ajustes.
@action({ UUID: `${pluginUuid}.previous` })
export class PreviousAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "previous";
	protected override readonly isQueueRequired = true;

	protected override execute(): Promise<void> {
		return this.services.client.previous();
	}

	protected override buildView({ previous, settings }: ViewContext): KeyView {
		return buildSkipView("previous", previous, settings, this.services.coverCache);
	}
}
