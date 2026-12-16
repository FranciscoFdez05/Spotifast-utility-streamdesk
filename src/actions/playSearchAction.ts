import { action } from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { pluginUuid } from "../config/constants";
import { parseSearchSettings } from "../config/settings";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastError } from "../services/spotifastError";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Busca el texto configurado y reproduce el mejor resultado.
@action({ UUID: `${pluginUuid}.play-search` })
export class PlaySearchAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "search";

	protected override async execute(settings: JsonObject): Promise<void> {
		const search = parseSearchSettings(settings);
		if (search.query === "") {
			throw new SpotifastError("failed", "Falta el texto de búsqueda en los ajustes de la tecla");
		}
		await this.services.client.playSearch(search);
	}

	protected override buildView({ settings }: ViewContext): KeyView {
		const { query } = parseSearchSettings(settings);
		return query === ""
			? { icon: "search", iconColor: colors.muted, lines: ["Sin texto"], lineColor: colors.muted }
			: { icon: "search", iconColor: colors.foreground, lines: [query] };
	}
}
