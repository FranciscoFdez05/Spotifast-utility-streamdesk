// Adaptador de los procesos del sistema. Es el único módulo que lanza programas,
// siempre con los argumentos en array y sin pasar por un intérprete de comandos.

import { execFile, spawn } from "node:child_process";
import path from "node:path";

export type ProcessResult = {
	// null si el proceso no llegó a arrancar o se canceló por tiempo.
	exitCode: number | null;
	isTimeout: boolean;
	stdout: string;
	stderr: string;
};

export interface ProcessRunner {
	run(file: string, args: readonly string[], timeoutMs: number): Promise<ProcessResult>;
	launch(file: string): Promise<void>;
}

export class NodeProcessRunner implements ProcessRunner {
	// Ejecuta el programa y espera a que termine. Nunca rechaza la promesa:
	// quien llama decide qué significa cada código de salida.
	public run(file: string, args: readonly string[], timeoutMs: number): Promise<ProcessResult> {
		return new Promise((resolve) => {
			const options = { encoding: "utf8", timeout: timeoutMs, windowsHide: true } as const;
			try {
				execFile(file, args, options, (error, stdout, stderr) => {
					resolve({
						exitCode: getExitCode(error),
						isTimeout: error?.killed === true,
						stdout,
						stderr: stderr || (error?.message ?? ""),
					});
				});
			} catch (error) {
				// Node lanza de forma síncrona con algunos archivos no ejecutables, como un .bat.
				resolve({ exitCode: null, isTimeout: false, stdout: "", stderr: String(error) });
			}
		});
	}

	// Abre el programa desligado del plugin, para que siga vivo si este se reinicia.
	public launch(file: string): Promise<void> {
		return new Promise((resolve, reject) => {
			const child = spawn(file, [], { cwd: path.dirname(file), detached: true, stdio: "ignore" });
			child.once("error", reject);
			child.once("spawn", () => {
				child.unref();
				resolve();
			});
		});
	}
}

function getExitCode(error: { code?: string | number | null } | null): number | null {
	if (error === null) {
		return 0;
	}
	return typeof error.code === "number" ? error.code : null;
}
