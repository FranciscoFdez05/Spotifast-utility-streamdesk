import {
	action,
	SingletonAction,
	type DialAction,
	type DialDownEvent,
	type DialRotateEvent,
	type TouchTapEvent,
	type WillAppearEvent,
	type WillDisappearEvent,
} from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { pluginUuid } from "../config/constants";
import { parseVolumeStep, toSettings } from "../config/settings";
import { colors } from "../rendering/icons";
import { renderDialIcon } from "../rendering/keyRenderer";
import type { PlayerStatus } from "../services/playerStatus";
import { getErrorLabel, toSpotifastError } from "../services/spotifastError";
import type { PluginServices } from "./pluginServices";

type DialFeedback = { title: string; icon: string; value: string; indicator: number };

// Dial de volumen: girar ajusta, pulsar silencia y tocar la pantalla alterna la reproducción.
// No usa el giro con el dial pulsado porque OpenDeck no informa de él.
@action({ UUID: `${pluginUuid}.volume-dial` })
export class VolumeDialAction extends SingletonAction {
	readonly #services: PluginServices;
	#pendingDelta = 0;
	#isSending = false;
	readonly #lastFeedback = new Map<string, string>();

	constructor(services: PluginServices) {
		super();
		this.#services = services;
	}

	public override onWillAppear(event: WillAppearEvent): void {
		if (!event.action.isDial()) {
			return;
		}
		const dial = event.action;
		this.#services.poller.subscribe(dial.id, (status) => this.#showStatus(dial, status));
		this.#lastFeedback.delete(dial.id);
		this.#showStatus(dial, this.#services.poller.status);
	}

	public override onWillDisappear(event: WillDisappearEvent): void {
		this.#services.poller.unsubscribe(event.action.id);
	}

	public override onDialRotate(event: DialRotateEvent): Promise<void> {
		this.#pendingDelta += event.payload.ticks * parseVolumeStep(toSettings(event.payload.settings));
		return this.#run(event.action, () => this.#sendPendingVolume());
	}

	public override onDialDown(event: DialDownEvent): Promise<void> {
		return this.#run(event.action, () => this.#services.client.toggleMute());
	}

	public override onTouchTap(event: TouchTapEvent): Promise<void> {
		return this.#run(event.action, () => this.#services.client.playPause("toggle"));
	}

	// Agrupa los giros que llegan mientras hay un comando en marcha. Un proceso por cada
	// muesca iría por detrás de la mano.
	async #sendPendingVolume(): Promise<void> {
		if (this.#isSending) {
			return;
		}
		this.#isSending = true;
		try {
			while (this.#pendingDelta !== 0) {
				const delta = Math.min(100, Math.max(-100, this.#pendingDelta));
				this.#pendingDelta = 0;
				await this.#services.client.changeVolume(delta);
				this.#services.poller.applyVolumeDelta(delta);
			}
		} finally {
			this.#pendingDelta = 0;
			this.#isSending = false;
		}
	}

	async #run(dial: DialAction<JsonObject>, execute: () => Promise<void>): Promise<void> {
		try {
			await execute();
		} catch (error) {
			this.#services.logError(toSpotifastError(error).message);
			await dial.showAlert();
		}
		this.#services.poller.refreshAfterCommand();
	}

	#showStatus(dial: DialAction<JsonObject>, status: PlayerStatus): void {
		// El estado cambia en cada lectura por la posición de la canción, que aquí no se muestra.
		const feedback = buildFeedback(status);
		const feedbackKey = JSON.stringify(feedback);
		if (feedbackKey === this.#lastFeedback.get(dial.id)) {
			return;
		}
		this.#lastFeedback.set(dial.id, feedbackKey);
		dial.setFeedback(feedback).catch((error: unknown) => {
			this.#services.logError(`No se ha podido actualizar el dial: ${String(error)}`);
		});
	}
}

function buildFeedback(status: PlayerStatus): DialFeedback {
	if (status.kind === "track") {
		return {
			title: status.title,
			icon: renderDialIcon("volume", status.isPlaying ? colors.accent : colors.foreground),
			value: status.volume === null ? "--" : `${status.volume} %`,
			indicator: status.volume ?? 0,
		};
	}
	const title = status.kind === "unavailable" ? getErrorLabel(status.reason) : "Spotifast";
	return { title, icon: renderDialIcon("volume", colors.muted), value: "--", indicator: 0 };
}
