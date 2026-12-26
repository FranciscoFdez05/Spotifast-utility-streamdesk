// Punto de entrada: crea los servicios, registra las acciones y conecta con el programa anfitrión.

import { readFile } from "node:fs/promises";
import path from "node:path";

import streamDeck from "@elgato/streamdeck";

import { LikeAction } from "./actions/likeAction";
import { MuteAction } from "./actions/muteAction";
import { NextAction } from "./actions/nextAction";
import { NowPlayingAction } from "./actions/nowPlayingAction";
import { OpenAction } from "./actions/openAction";
import { PlayPauseAction } from "./actions/playPauseAction";
import { PlaySearchAction } from "./actions/playSearchAction";
import type { PluginServices } from "./actions/pluginServices";
import { PreviousAction } from "./actions/previousAction";
import { ProgressAction } from "./actions/progressAction";
import { QueueListAction } from "./actions/queueListAction";
import { QueueTrackAction } from "./actions/queueTrackAction";
import { RepeatAction } from "./actions/repeatAction";
import { RestartAction } from "./actions/restartAction";
import { SeekAction } from "./actions/seekAction";
import { ShuffleAction } from "./actions/shuffleAction";
import { TrackInfoAction } from "./actions/trackInfoAction";
import { VolumeDialAction } from "./actions/volumeDialAction";
import { VolumeDownAction, VolumeUpAction } from "./actions/volumeKeyActions";
import { pluginUuid } from "./config/constants";
import { GlobalSettingsStore } from "./config/globalSettingsStore";
import { MarqueeClock } from "./rendering/marqueeClock";
import { CoverCache } from "./services/coverCache";
import { ExecutableLocator } from "./services/executableLocator";
import { NodeProcessRunner } from "./services/processRunner";
import { PreviousTracks } from "./services/previousTracks";
import { parseHistory } from "./services/queue";
import { QueueStore } from "./services/queueStore";
import { locateSession } from "./services/sessionLocator";
import { SpotifastClient } from "./services/spotifastClient";
import { toSpotifastError } from "./services/spotifastError";
import { StatusPoller } from "./services/statusPoller";

streamDeck.logger.setLevel("info");
const logger = streamDeck.logger.createScope("Spotifast");

const settingsStore = new GlobalSettingsStore();
const locator = new ExecutableLocator(() => settingsStore.current.executablePath);
const client = new SpotifastClient(locator, new NodeProcessRunner());
const locateSessionFile = async () => locateSession(await locator.locate(), process.env.LOCALAPPDATA ?? "");
const queueStore = new QueueStore({
	locateSession: locateSessionFile,
	getIntervalMs: () => settingsStore.current.pollSeconds * 1_000,
	onError: (message) => logger.warn(message),
});
const previousTracks = new PreviousTracks({
	readHistory: async () => parseHistory(await readFile(path.join(path.dirname(await locateSessionFile()), "history.json"), "utf8")),
	onError: (message) => logger.warn(message),
});
const poller = new StatusPoller({
	client,
	getIntervalMs: () => settingsStore.current.pollSeconds * 1_000,
	onError: (error) => logger.warn(error.message),
	onStatus: (status) => previousTracks.observe(status, status.kind === "track" ? queueStore.getUpcoming(status) : null),
});

const services: PluginServices = {
	client,
	poller,
	coverCache: new CoverCache({ fetch, onError: (message) => logger.warn(message) }),
	queueStore,
	previousTracks,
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
streamDeck.actions.registerAction(new QueueTrackAction(services));
streamDeck.actions.registerAction(new QueueListAction(services));
streamDeck.actions.registerAction(new ProgressAction(services));
streamDeck.actions.registerAction(new TrackInfoAction(services));
streamDeck.actions.registerAction(new ShuffleAction(services));
streamDeck.actions.registerAction(new RepeatAction(services));
streamDeck.actions.registerAction(new SeekAction(services));
streamDeck.actions.registerAction(new RestartAction(services));
streamDeck.actions.registerAction(new MuteAction(services));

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
