import { action } from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { pluginUuid } from "../config/constants";
import { parseVolumeStep } from "../config/settings";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { ViewContext } from "./keyPresenter";
import { SpotifastKeyAction } from "./spotifastKeyAction";

// Parte común de subir y bajar: solo cambian el icono y el signo.
abstract class VolumeKeyAction extends SpotifastKeyAction {
	protected abstract readonly direction: 1 | -1;

	protected override async execute(settings: JsonObject): Promise<void> {
		const delta = this.direction * parseVolumeStep(settings);
		await this.services.client.changeVolume(delta);
		this.services.poller.applyVolumeDelta(delta);
	}

	protected override buildView({ status }: ViewContext): KeyView {
		const hasVolume = status.kind === "track" && status.volume !== null;
		return { icon: this.idleIcon, iconColor: colors.foreground, lines: hasVolume ? [`${status.volume} %`] : [] };
	}
}

@action({ UUID: `${pluginUuid}.volume-up` })
export class VolumeUpAction extends VolumeKeyAction {
	protected override readonly idleIcon: IconName = "volumeUp";
	protected override readonly direction = 1;
}

@action({ UUID: `${pluginUuid}.volume-down` })
export class VolumeDownAction extends VolumeKeyAction {
	protected override readonly idleIcon: IconName = "volumeDown";
	protected override readonly direction = -1;
}
