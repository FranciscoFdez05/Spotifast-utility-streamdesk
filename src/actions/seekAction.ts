import { action } from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { pluginUuid } from "../config/constants";
import { parseSeekSeconds } from "../config/settings";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Avanza o retrocede dentro de la canción los segundos configurados.
@action({ UUID: `${pluginUuid}.seek` })
export class SeekAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "forward";

	protected override execute(settings: JsonObject): Promise<void> {
		return this.services.client.seek(parseSeekSeconds(settings));
	}

	protected override buildView({ settings }: ViewContext): KeyView {
		const seconds = parseSeekSeconds(settings);
		return seconds < 0
			? { icon: "rewind", iconColor: colors.foreground, lines: [`${seconds} s`] }
			: { icon: "forward", iconColor: colors.foreground, lines: [`+${seconds} s`] };
	}
}
