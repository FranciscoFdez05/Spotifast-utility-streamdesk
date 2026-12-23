import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import type { IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { buildSkipView } from "./skipView";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Salta a la canción siguiente. De fondo muestra su portada, salvo que se desactive en los ajustes.
@action({ UUID: `${pluginUuid}.next` })
export class NextAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "next";
	protected override readonly isQueueRequired = true;

	protected override execute(): Promise<void> {
		return this.services.client.next();
	}

	protected override buildView({ upcoming, settings }: ViewContext): KeyView {
		return buildSkipView("next", upcoming?.[0] ?? null, settings, this.services.coverCache);
	}
}
