// ============================================
// LERNAPP - Export / Import
// ============================================

function exportProgress() {
    const exportData = {
        global: {
            darkMode: state.darkMode,
            grade: state.grade,
            currentSubject: currentSubject,
            showSkipButton: state.showSkipButton
        },
        subjects: {}
    };

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('lernapp_') && !key.startsWith('lernapp_darkMode') && !key.startsWith('lernapp_grade') && !key.startsWith('lernapp_currentSubject')) {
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
            if (importedData.global && importedData.subjects) {
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (key.startsWith('lernapp_')) localStorage.removeItem(key);
                }

                localStorage.setItem('lernapp_darkMode', importedData.global.darkMode);
                localStorage.setItem('lernapp_grade', importedData.global.grade);
                localStorage.setItem('lernapp_currentSubject', importedData.global.currentSubject);
                localStorage.setItem('lernapp_showSkipButton', importedData.global.showSkipButton);

                Object.entries(importedData.subjects).forEach(([key, data]) => {
                    localStorage.setItem(key, JSON.stringify(data));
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
