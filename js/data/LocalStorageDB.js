// LocalStorageDB.js
// Implementation for saving/loading to Browser's LocalStorage.

export class LocalStorageDB {
    constructor(saveKey = 'maple_idle_save_v1') {
        this.saveKey = saveKey;
    }

    // Wrap in Promise to mimic Database async behavior
    async saveState(state) {
        return new Promise((resolve) => {
            try {
                const serialized = JSON.stringify(state);
                localStorage.setItem(this.saveKey, serialized);
                resolve(true);
            } catch (e) {
                console.error("Failed saving to LocalStorage", e);
                resolve(false);
            }
        });
    }

    async loadState() {
        return new Promise((resolve) => {
            try {
                const data = localStorage.getItem(this.saveKey);
                if (data) {
                    resolve(JSON.parse(data));
                } else {
                    resolve(null); // No save found
                }
            } catch (e) {
                console.error("Failed loading from LocalStorage", e);
                resolve(null);
            }
        });
    }
}
