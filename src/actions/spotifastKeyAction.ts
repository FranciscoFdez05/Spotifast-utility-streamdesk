// Base de todas las acciones de tecla (patrón Template Method): gestiona el ciclo de vida
// y los errores, y deja a cada acción solo su comando y su aspecto.

import {
	SingletonAction,
	type DidReceiveSettingsEvent,
	type KeyDownEvent,
	type WillAppearEvent,
	type WillDisappearEvent,
} from "@elgato/streamdeck";
import type { JsonObject } from "@elgato/utils";

import { toSettings } from "../config/settings";
import type { IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import { toSpotifastError } from "../services/spotifastError";
import { KeyPresenter, type ViewContext } from "./keyPresenter";
import type { PluginServices } from "./pluginServices";

export abstract class SpotifastKeyAction extends SingletonAction {
	protected readonly services: PluginServices;
	protected abstract readonly idleIcon: IconName;
	protected readonly isStatusRequired: boolean = true;
	protected readonly isQueueRequired: boolean = false;
	readonly #presenters = new Map<string, KeyPresenter>();

	constructor(services: PluginServices) {
		super();
		this.services = services;
	}

	protected abstract execute(settings: JsonObject): Promise<void>;
	protected abstract buildView(context: ViewContext): KeyView;

	public override onWillAppear(event: WillAppearEvent): void {
		// Dentro de una multiacción no hay tecla propia que dibujar.
		if (!event.action.isKey() || event.action.isInMultiAction()) {
			return;
		}

		// OpenDeck repite willAppear al recargar el plugin, sin willDisappear previo.
		this.#presenters.get(event.action.id)?.stop();
		const presenter = new KeyPresenter({
			target: event.action,
			settings: toSettings(event.payload.settings),
			idleIcon: this.idleIcon,
			isStatusRequired: this.isStatusRequired,
			isQueueRequired: this.isQueueRequired,
			buildView: (context) => this.buildView(context),
			services: this.services,
		});
		this.#presenters.set(event.action.id, presenter);
		presenter.start();
	}

	public override onWillDisappear(event: WillDisappearEvent): void {
		this.#presenters.get(event.action.id)?.stop();
		this.#presenters.delete(event.action.id);
	}

	public override onDidReceiveSettings(event: DidReceiveSettingsEvent): void {
		this.#presenters.get(event.action.id)?.updateSettings(toSettings(event.payload.settings));
	}

	public override async onKeyDown(event: KeyDownEvent): Promise<void> {
		try {
			await this.execute(toSettings(event.payload.settings));
			this.#presenters.get(event.action.id)?.clearError();
		} catch (error) {
			const spotifastError = toSpotifastError(error);
			this.services.logError(spotifastError.message);
			this.#presenters.get(event.action.id)?.showError(spotifastError.kind);
			await event.action.showAlert();
		}
		this.services.poller.refreshAfterCommand();
	}
}
