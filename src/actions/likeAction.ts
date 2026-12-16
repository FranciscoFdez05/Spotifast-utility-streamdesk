import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Añade o quita la canción de favoritos. La CLI solo permite alternar,
// por eso el manifest no ofrece esta acción en multiacciones.
@action({ UUID: `${pluginUuid}.like` })
export class LikeAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "heartOutline";

	protected override execute(): Promise<void> {
		return this.services.client.toggleLike();
	}

	protected override buildView({ status }: ViewContext): KeyView {
		if (status.kind !== "track" || status.isSaved === null) {
			return { icon: "heartOutline", iconColor: colors.muted, lines: [] };
		}
		return status.isSaved
			? { icon: "heartFilled", iconColor: colors.accent, lines: [] }
			: { icon: "heartOutline", iconColor: colors.foreground, lines: [] };
	}
}
