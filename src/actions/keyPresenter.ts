// Mantiene actualizada la imagen de una tecla visible: estado, error temporal y marquesina.

import type { JsonObject } from "@elgato/utils";

import { errorLabelMs } from "../config/constants";
import { colors, type IconName } from "../rendering/icons";
import { needsMarquee, renderKey, type KeyView } from "../rendering/keyRenderer";
import type { PlayerStatus } from "../services/playerStatus";
import type { QueueItem } from "../services/queue";
import { getErrorLabel, type SpotifastErrorKind } from "../services/spotifastError";
import type { PluginServices } from "./pluginServices";

export type ViewContext = {
	status: PlayerStatus;
	settings: JsonObject;
	// null si aún no se conoce la cola o la tecla no la necesita.
	upcoming: readonly QueueItem[] | null;
	previous: QueueItem | null;
};

export type KeyPresenterOptions = {
	target: { id: string; setImage(image: string): Promise<void> };
	settings: JsonObject;
	idleIcon: IconName;
	// false en las teclas que siguen siendo útiles con Spotifast cerrado.
	isStatusRequired: boolean;
	isQueueRequired: boolean;
	buildView: (context: ViewContext) => KeyView;
	services: Pick<PluginServices, "poller" | "coverCache" | "queueStore" | "previousTracks" | "settingsStore" | "marqueeClock" | "logError">;
};

export class KeyPresenter {
	readonly #options: KeyPresenterOptions;
	#settings: JsonObject;
	#error: SpotifastErrorKind | null = null;
	#errorTimer: NodeJS.Timeout | undefined;
	#marqueeStep = 0;
	#lastText = "";
	#lastImage = "";

	constructor(options: KeyPresenterOptions) {
		this.#options = options;
		this.#settings = options.settings;
	}

	public start(): void {
		const { services, target, isStatusRequired, isQueueRequired } = this.#options;
		if (isStatusRequired) {
			services.poller.subscribe(target.id, () => this.#render());
		}
		if (isQueueRequired) {
			services.queueStore.subscribe(target.id, () => this.#render());
			services.previousTracks.subscribe(target.id, () => this.#render());
		}
		services.coverCache.subscribe(target.id, () => this.#render());
		services.settingsStore.subscribe(target.id, () => this.#render());
		this.#render();
	}

	public stop(): void {
		const { services, target } = this.#options;
		services.poller.unsubscribe(target.id);
		services.queueStore.unsubscribe(target.id);
		services.previousTracks.unsubscribe(target.id);
		services.coverCache.unsubscribe(target.id);
		services.settingsStore.unsubscribe(target.id);
		services.marqueeClock.stop(target.id);
		clearTimeout(this.#errorTimer);
	}

	public updateSettings(settings: JsonObject): void {
		this.#settings = settings;
		this.#render();
	}

	// Muestra el motivo del fallo unos segundos y vuelve al estado normal.
	public showError(kind: SpotifastErrorKind): void {
		this.#error = kind;
		clearTimeout(this.#errorTimer);
		this.#errorTimer = setTimeout(() => this.clearError(), errorLabelMs);
		this.#render();
	}

	public clearError(): void {
		if (this.#error !== null) {
			clearTimeout(this.#errorTimer);
			this.#error = null;
			this.#render();
		}
	}

	#render(): void {
		const { services, target } = this.#options;
		const { isMarqueeEnabled } = services.settingsStore.current;
		const view = this.#getView();

		const text = view.lines.join("\n");
		if (text !== this.#lastText) {
			this.#lastText = text;
			this.#marqueeStep = 0;
		}

		if (isMarqueeEnabled && needsMarquee(view)) {
			services.marqueeClock.start(target.id, () => {
				this.#marqueeStep++;
				this.#render();
			});
		} else {
			services.marqueeClock.stop(target.id);
		}

		this.#sendImage(renderKey(view, { isMarqueeEnabled, marqueeStep: this.#marqueeStep }));
	}

	#getView(): KeyView {
		const { services, idleIcon, isStatusRequired, isQueueRequired, buildView } = this.#options;
		const { status } = services.poller;

		if (this.#error !== null) {
			return { icon: idleIcon, iconColor: colors.error, lines: [getErrorLabel(this.#error)], lineColor: colors.error };
		}
		if (isStatusRequired && status.kind === "unavailable") {
			const color = status.reason === "closed" ? colors.muted : colors.error;
			return { icon: idleIcon, iconColor: color, lines: [getErrorLabel(status.reason)], lineColor: color };
		}
		const upcoming = isQueueRequired && status.kind === "track" ? services.queueStore.getUpcoming(status) : null;
		return buildView({ status, settings: this.#settings, upcoming, previous: services.previousTracks.latest });
	}

	// Repetir una imagen idéntica haría trabajar a OpenDeck, que guarda cada cambio en el perfil.
	#sendImage(image: string): void {
		if (image === this.#lastImage) {
			return;
		}
		this.#lastImage = image;
		this.#options.target.setImage(image).catch((error: unknown) => {
			this.#options.services.logError(`No se ha podido actualizar la tecla: ${String(error)}`);
		});
	}
}
