import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import { parseTimeMode } from "../config/settings";
import { formatTime } from "../rendering/formatTime";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Muestra el tiempo de la canción y una barra de progreso; al pulsar alterna la reproducción.
@action({ UUID: `${pluginUuid}.progress` })
export class ProgressAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "clock";

	protected override execute(): Promise<void> {
		return this.services.client.playPause("toggle");
	}

	protected override buildView({ status, settings }: ViewContext): KeyView {
		if (status.kind !== "track" || status.positionMs === null || !status.durationMs) {
			return { icon: "clock", iconColor: colors.muted, lines: ["--:--"], lineColor: colors.muted };
		}
		const { positionMs, durationMs, isPlaying } = status;
		const isRemaining = parseTimeMode(settings) === "remaining";
		return {
			icon: isPlaying ? "clock" : "pause",
			iconColor: isPlaying ? colors.accent : colors.muted,
			lines: [isRemaining ? `-${formatTime(durationMs - positionMs)}` : formatTime(positionMs)],
			progress: Math.min(1, positionMs / durationMs),
		};
	}
}
