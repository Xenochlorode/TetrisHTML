// Código partilhado do modal de Definições (usado em index.html e tetris.html)
// O modal vem de w3schools; o HTML está em settings.html e é carregado com fetch.
// Nota: scripts dentro de HTML inserido com innerHTML não são executados,
// por isso toda a lógica do modal tem de estar aqui.

// teclas por defeito de cada ação do jogo (KeyboardEvent.code)
const DEFAULT_KEYMAP = {
    moveLeft: "ArrowLeft",
    moveRight: "ArrowRight",
    moveDown: "ArrowDown",
    rotate: "ArrowUp",
    pause: "KeyP"
};

// mapa de teclas que está a ser editado no modal (só é guardado ao carregar em "Salvar")
let editingKeymap = null;

function getKeymap() {
    try {
        const saved = JSON.parse(localStorage.getItem("keymap"));
        // junta com as teclas por defeito caso falte alguma ação
        return Object.assign({}, DEFAULT_KEYMAP, saved);
    } catch (e) {
        return Object.assign({}, DEFAULT_KEYMAP);
    }
}

function prettyPrint(code) {
    if (!code) {
        return "—";
    }
    const names = {
        ArrowLeft: "←",
        ArrowRight: "→",
        ArrowUp: "↑",
        ArrowDown: "↓",
        Space: "Espaço",
        Enter: "Enter",
        ShiftLeft: "Shift Esq.",
        ShiftRight: "Shift Dir.",
        ControlLeft: "Ctrl Esq.",
        ControlRight: "Ctrl Dir."
    };
    return names[code] ?? code.replace("Key", "").replace("Digit", "").replace("Numpad", "Num ");
}

function dismissModal() {
    const modal = document.getElementById("settingsModal");
    if (modal) {
        modal.style.display = "none";
    }
}

function refreshKeyLabels() {
    document.querySelectorAll(".keybind-btn").forEach(button => {
        button.textContent = prettyPrint(editingKeymap[button.dataset.action]);
    });
}

function initKeybinds() {
    editingKeymap = getKeymap();
    refreshKeyLabels();

    document.querySelectorAll(".keybind-btn").forEach(button => {
        button.addEventListener("click", () => {
            button.textContent = "Prima uma tecla…";
            button.classList.add("listening");

            const onKey = (e) => {
                e.preventDefault();
                e.stopPropagation();

                // Escape cancela a alteração
                if (e.code !== "Escape") {
                    const action = button.dataset.action;
                    const conflict = Object.entries(editingKeymap)
                        .find(([a, code]) => code === e.code && a !== action);

                    if (conflict) {
                        // a tecla passa para esta ação e a outra fica sem tecla
                        editingKeymap[conflict[0]] = null;
                        alert(`A tecla ${prettyPrint(e.code)} estava atribuída a "${conflict[0]}". Atribua outra tecla a essa ação.`);
                    }
                    editingKeymap[action] = e.code;
                }
                cleanup();
            };

            const onBlur = () => cleanup(); // a janela perdeu o foco a meio

            function cleanup() {
                document.removeEventListener("keydown", onKey, true);
                window.removeEventListener("blur", onBlur);
                button.classList.remove("listening");
                refreshKeyLabels();
            }

            // capture = true para o jogo não receber a tecla enquanto se escolhe
            document.addEventListener("keydown", onKey, true);
            window.addEventListener("blur", onBlur);
        });
    });

    document.getElementById("resetKeys").addEventListener("click", () => {
        editingKeymap = Object.assign({}, DEFAULT_KEYMAP);
        refreshKeyLabels();
    });
}

function initSettingsModal() {
    const musicInput = document.getElementById("music-range");
    const musicOutput = document.getElementById("musicValue");

    // repõe os valores guardados ao abrir
    musicInput.value = localStorage.getItem("music") ?? 5; // ?? retorna 5 se o outro for null
    musicOutput.textContent = musicInput.value;

    musicInput.addEventListener("input", function () {
        musicOutput.textContent = musicInput.value;
    });

    const soundInput = document.getElementById("sound-range");
    const soundOutput = document.getElementById("soundValue");
    soundInput.value = localStorage.getItem("sound") ?? 5;
    soundOutput.textContent = soundInput.value;

    soundInput.addEventListener("input", function () {
        soundOutput.textContent = soundInput.value;
    });

    initKeybinds();

    document.getElementById("saveSettings").addEventListener("click", function () {
        localStorage.setItem("music", musicInput.value);
        localStorage.setItem("sound", soundInput.value);
        localStorage.setItem("keymap", JSON.stringify(editingKeymap));
        dismissModal();
    });
}

async function loadSettings() {
    try {
        const response = await fetch("settings.html");
        if (!response.ok) {
            throw new Error(response.status + "");
        }
        document.getElementById("settings-modal").innerHTML = await response.text();
    } catch (e) {
        alert("Não foi possível abrir as Definições. A página tem de ser aberta através de um servidor web (http://), não diretamente do disco.");
        return;
    }
    document.getElementById("settingsModal").style.display = "grid";
    initSettingsModal();
    document.activeElement.blur();
}
