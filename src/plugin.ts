// Punto de entrada: crea los servicios, registra las acciones y conecta con el programa anfitrión.

import streamDeck from "@elgato/streamdeck";

import { LikeAction } from "./actions/likeAction";
import { NextAction } from "./actions/nextAction";
import { NowPlayingAction } from "./actions/nowPlayingAction";
import { OpenAction } from "./actions/openAction";
import { PlayPauseAction } from "./actions/playPauseAction";
import { PlaySearchAction } from "./actions/playSearchAction";
import type { PluginServices } from "./actions/pluginServices";
import { PreviousAction } from "./actions/previousAction";
import { VolumeDialAction } from "./actions/volumeDialAction";
import { VolumeDownAction, VolumeUpAction } from "./actions/volumeKeyActions";
import { pluginUuid } from "./config/constants";
import { GlobalSettingsStore } from "./config/globalSettingsStore";
import { MarqueeClock } from "./rendering/marqueeClock";
import { ExecutableLocator } from "./services/executableLocator";
import { NodeProcessRunner } from "./services/processRunner";
import { SpotifastClient } from "./services/spotifastClient";
import { toSpotifastError } from "./services/spotifastError";
import { StatusPoller } from "./services/statusPoller";

streamDeck.logger.setLevel("info");
const logger = streamDeck.logger.createScope("Spotifast");

const settingsStore = new GlobalSettingsStore();
const locator = new ExecutableLocator(() => settingsStore.current.executablePath);
const client = new SpotifastClient(locator, new NodeProcessRunner());
const poller = new StatusPoller({
	client,
	getIntervalMs: () => settingsStore.current.pollSeconds * 1_000,
	onError: (error) => logger.warn(error.message),
});

const services: PluginServices = {
	client,
	poller,
	settingsStore,
	marqueeClock: new MarqueeClock(),
	logError: (message) => logger.error(message),
};

streamDeck.actions.registerAction(new PlayPauseAction(services));
streamDeck.actions.registerAction(new NextAction(services));
streamDeck.actions.registerAction(new PreviousAction(services));
streamDeck.actions.registerAction(new VolumeUpAction(services));
streamDeck.actions.registerAction(new VolumeDownAction(services));
streamDeck.actions.registerAction(new VolumeDialAction(services));
streamDeck.actions.registerAction(new LikeAction(services));
streamDeck.actions.registerAction(new PlaySearchAction(services));
streamDeck.actions.registerAction(new NowPlayingAction(services));
streamDeck.actions.registerAction(new OpenAction(services));

// El Property Inspector no tiene acceso al disco: pregunta aquí qué ejecutable se va a usar.
async function sendExecutableStatus(): Promise<void> {
	try {
		const executablePath = await locator.locate();
		await streamDeck.ui.sendToPropertyInspector({ event: "executableStatus", isFound: true, message: executablePath });
	} catch (error) {
		const { message } = toSpotifastError(error);
		await streamDeck.ui.sendToPropertyInspector({ event: "executableStatus", isFound: false, message });
	}
}

function reportFailure(error: unknown): void {
	logger.error(toSpotifastError(error).message);
}

settingsStore.subscribe(pluginUuid, () => {
	poller.refresh();
	sendExecutableStatus().catch(reportFailure);
});

streamDeck.settings.onDidReceiveGlobalSettings((event) => settingsStore.update(event.settings));

streamDeck.ui.onSendToPlugin((event) => {
	const { payload } = event;
	if (payload !== null && typeof payload === "object" && "event" in payload && payload.event === "checkExecutable") {
		sendExecutableStatus().catch(reportFailure);
	}
});

streamDeck
	.connect()
	.then(async () => settingsStore.update(await streamDeck.settings.getGlobalSettings()))
	.catch(reportFailure);
