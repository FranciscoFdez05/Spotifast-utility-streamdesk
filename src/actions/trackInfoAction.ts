import { action } from "@elgato/streamdeck";

import { pluginUuid } from "../config/constants";
import { parseInfoField, type InfoField } from "../config/settings";
import { formatTime } from "../rendering/formatTime";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { TrackStatus } from "../services/playerStatus";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

type FieldView = { label: string; icon: IconName; getValue: (track: TrackStatus) => string };

const fieldViews: Record<InfoField, FieldView> = {
	album: { label: "Álbum", icon: "album", getValue: ({ album }) => album },
	artists: { label: "Artista", icon: "person", getValue: ({ artists }) => artists },
	title: { label: "Canción", icon: "note", getValue: ({ title }) => title },
	duration: { label: "Duración", icon: "clock", getValue: ({ durationMs }) => (durationMs ? formatTime(durationMs) : "") },
	device: { label: "Dispositivo", icon: "speaker", getValue: ({ device }) => device },
};

// Muestra el dato elegido de la canción; al pulsar alterna la reproducción.
@action({ UUID: `${pluginUuid}.track-info` })
export class TrackInfoAction extends SpotifastKeyAction {
	protected override readonly idleIcon: IconName = "note";

	protected override execute(): Promise<void> {
		return this.services.client.playPause("toggle");
	}

	protected override buildView({ status, settings }: ViewContext): KeyView {
		const { label, icon, getValue } = fieldViews[parseInfoField(settings)];
		const value = status.kind === "track" ? getValue(status) : "";
		return { icon, iconColor: value === "" ? colors.muted : colors.accent, lines: [value || "--", label] };
	}
}
