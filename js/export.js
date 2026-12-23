// ============================================
// LERNAPP - Export / Import
// ============================================

const GLOBAL_STORAGE_KEYS = [
    'lernapp_darkMode',
    'lernapp_grade',
    'lernapp_currentSubject',
    'lernapp_showSkipButton',
    'lernapp_confetti',
    'lernapp_smartMode'
];

function exportProgress() {
    const exportData = {
        global: {
            darkMode: state.darkMode,
            grade: state.grade,
            currentSubject: currentSubject,
            showSkipButton: state.showSkipButton,
            confetti: state.confetti,
            smartMode: state.smartMode
        },
        subjects: {}
    };

    const globalSet = new Set(GLOBAL_STORAGE_KEYS);
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('lernapp_') && !globalSet.has(key)) {
            try {
                exportData.subjects[key] = JSON.parse(localStorage.getItem(key));
            } catch (e) {
                console.error(`Fehler beim Parsen von localStorage Key ${key}:`, e);
            }
        }
    }

    const dataStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'lernapp_progress.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('Lernfortschritt erfolgreich exportiert als lernapp_progress.json!', 'success');
}

function importProgress(event) {
    if (!confirm('Möchtest du deinen Lernfortschritt importieren? Dein aktueller Fortschritt wird dabei überschrieben.')) {
        event.target.value = '';
        return;
    }

    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedData = JSON.parse(e.target.result);
            if (importedData.global && importedData.subjects && typeof importedData.subjects === 'object') {
                Object.keys(localStorage)
                    .filter(key => key.startsWith('lernapp_'))
                    .forEach(key => localStorage.removeItem(key));

                if ('darkMode' in importedData.global) localStorage.setItem('lernapp_darkMode', Boolean(importedData.global.darkMode));
                if (typeof importedData.global.grade === 'string') localStorage.setItem('lernapp_grade', importedData.global.grade);
                if (typeof importedData.global.currentSubject === 'string') localStorage.setItem('lernapp_currentSubject', importedData.global.currentSubject);
                if ('showSkipButton' in importedData.global) localStorage.setItem('lernapp_showSkipButton', Boolean(importedData.global.showSkipButton));
                if ('confetti' in importedData.global) localStorage.setItem('lernapp_confetti', Boolean(importedData.global.confetti));
                if ('smartMode' in importedData.global) localStorage.setItem('lernapp_smartMode', Boolean(importedData.global.smartMode));

                Object.entries(importedData.subjects).forEach(([key, data]) => {
                    if (key.startsWith('lernapp_') && data && typeof data === 'object') {
                        localStorage.setItem(key, JSON.stringify(data));
                    }
                });

                showToast('Lernfortschritt erfolgreich importiert! Die App wird neu geladen.', 'success');
                setTimeout(() => location.reload(), 900);
            } else {
                showToast('Fehler: Ungültiges Import-Dateiformat ("global" und "subjects" fehlen).', 'error', 5000);
            }
        } catch (error) {
            showToast('Fehler beim Lesen oder Parsen der Datei: ' + error.message, 'error', 5000);
        } finally {
            event.target.value = '';
        }
    };
    reader.readAsText(file);
}
