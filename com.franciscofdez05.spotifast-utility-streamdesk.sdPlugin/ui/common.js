// Ajustes comunes a todas las teclas y aviso del ejecutable detectado.
// La ruta es un campo de texto y no un selector de archivos: en OpenDeck el selector
// del navegador no devuelve la ruta real.

const pollOptions = [1, 2, 3, 5, 10, 30];

const globalSettingsMarkup = `
	<hr />
	<sdpi-item label="Spotifast.exe">
		<sdpi-textfield setting="executablePath" global placeholder="Detección automática"></sdpi-textfield>
	</sdpi-item>
	<p id="executableStatus"></p>
	<sdpi-item label="Actualizar cada">
		<sdpi-select setting="pollSeconds" global default="2" value-type="number"></sdpi-select>
	</sdpi-item>
	<sdpi-item label="Textos largos">
		<sdpi-checkbox setting="isMarqueeEnabled" global default="true" label="Desplazar"></sdpi-checkbox>
	</sdpi-item>
	<p class="note">Estos ajustes se aplican a todas las teclas del plugin.</p>
`;

function showExecutableStatus({ isFound, message }) {
	const element = document.getElementById("executableStatus");
	element.textContent = isFound ? `En uso: ${message}` : message;
	element.className = isFound ? "found" : "missing";
}

document.getElementById("globalSettings").innerHTML = globalSettingsMarkup;

// sdpi-select solo detecta las opciones que se añaden cuando ya está en la página.
const pollSelect = document.querySelector('sdpi-select[setting="pollSeconds"]');
for (const seconds of pollOptions) {
	const option = document.createElement("option");
	option.value = String(seconds);
	option.textContent = seconds === 1 ? "1 segundo" : `${seconds} segundos`;
	pollSelect.append(option);
}

const { streamDeckClient } = SDPIComponents;

streamDeckClient.sendToPropertyInspector.subscribe(({ payload }) => {
	if (payload?.event === "executableStatus") {
		showExecutableStatus(payload);
	}
});

streamDeckClient.send("sendToPlugin", { event: "checkExecutable" });
