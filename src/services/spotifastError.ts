// Errores de dominio al hablar con Spotifast.

export type SpotifastErrorKind = "notFound" | "closed" | "timeout" | "failed";

// Textos cortos: tienen que caber en una tecla de 144 px.
const labels: Record<SpotifastErrorKind, string> = {
	notFound: "Sin ejecutable",
	closed: "Cerrado",
	timeout: "Sin respuesta",
	failed: "Error",
};

export class SpotifastError extends Error {
	public readonly kind: SpotifastErrorKind;

	constructor(kind: SpotifastErrorKind, message: string) {
		super(message);
		this.name = "SpotifastError";
		this.kind = kind;
	}
}

export function getErrorLabel(kind: SpotifastErrorKind): string {
	return labels[kind];
}

// Convierte cualquier excepción en un error de dominio para no perder su mensaje.
export function toSpotifastError(error: unknown): SpotifastError {
	if (error instanceof SpotifastError) {
		return error;
	}
	return new SpotifastError("failed", error instanceof Error ? error.message : String(error));
}
