// Cálculo de la marquesina. El plugin no puede medir texto, así que el ancho se estima por carácter.

export const keySize = 144;
const sideMargin = 6;
const loopGap = 40;
const pixelsPerStep = 14;
// Pasos que el texto espera quieto antes de empezar cada vuelta.
const holdSteps = 3;

const availableWidth = keySize - sideMargin * 2;

const narrowCharacters = /[iljtfrI.,:;'!|()[\] ]/;
const wideCharacters = /[mwMW@%]/;
const upperOrDigit = /[\p{Lu}\p{Nd}]/u;
// A partir de aquí empiezan CJK, kana, hangul y emojis, que ocupan un cuadrado completo.
const firstFullWidthCodePoint = 0x2e80;

// Estima el ancho en píxeles, tirando a ancho para que las copias del texto no se solapen.
export function estimateTextWidth(text: string, fontSize: number): number {
	let widthInEms = 0;
	for (const character of text) {
		widthInEms += getCharacterWidth(character);
	}
	return Math.ceil(widthInEms * fontSize);
}

export function isOverflowing(text: string, fontSize: number): boolean {
	return estimateTextWidth(text, fontSize) > availableWidth;
}

// Posiciones x de las dos copias del texto en un paso dado. La segunda copia
// entra por la derecha mientras la primera sale, y así el bucle no tiene saltos.
export function getMarqueePositions(text: string, fontSize: number, step: number): [number, number] {
	const loopWidth = estimateTextWidth(text, fontSize) + loopGap;
	const movingSteps = Math.ceil(loopWidth / pixelsPerStep);
	const stepInCycle = step % (holdSteps + movingSteps);
	const offset = Math.max(0, stepInCycle - holdSteps) * pixelsPerStep;
	const firstX = sideMargin - offset;
	return [firstX, firstX + loopWidth];
}

// Recorta el texto con puntos suspensivos para cuando la marquesina está desactivada.
export function truncateText(text: string, fontSize: number): string {
	if (!isOverflowing(text, fontSize)) {
		return text;
	}
	// Avanza desde el principio: recortar desde el final bloquearía el plugin con textos enormes.
	let visibleText = "";
	let widthInEms = getCharacterWidth("…");
	for (const character of text) {
		widthInEms += getCharacterWidth(character);
		if (visibleText !== "" && Math.ceil(widthInEms * fontSize) > availableWidth) {
			break;
		}
		visibleText += character;
	}
	return `${visibleText.trimEnd()}…`;
}

function getCharacterWidth(character: string): number {
	if ((character.codePointAt(0) ?? 0) >= firstFullWidthCodePoint) {
		return 1.05;
	}
	if (narrowCharacters.test(character)) {
		return 0.36;
	}
	if (wideCharacters.test(character)) {
		return 0.95;
	}
	return upperOrDigit.test(character) ? 0.7 : 0.58;
}
