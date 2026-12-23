// Aspecto común de Siguiente y Anterior: la portada y el título de la canción a la que llevan, con su icono.

import type { JsonObject } from "@elgato/utils";

import { parseIsCoverVisible, parseIsTitleVisible } from "../config/settings";
import { colors, type IconName } from "../rendering/icons";
import type { KeyView } from "../rendering/keyRenderer";
import type { CoverCache } from "../services/coverCache";
import type { QueueItem } from "../services/queue";

export function buildSkipView(icon: IconName, item: QueueItem | null, settings: JsonObject, coverCache: CoverCache): KeyView {
	const coverUrl = parseIsCoverVisible(settings) ? (item?.coverUrl ?? null) : null;
	const image = coverUrl === null ? null : coverCache.get(coverUrl);
	const cover = image === null ? undefined : { image, isDimmed: false };
	const lines = item !== null && parseIsTitleVisible(settings) ? [item.title] : [];
	return { icon, iconColor: colors.foreground, lines, cover };
}
