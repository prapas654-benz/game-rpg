// StorageAdapter.js
// Interface pattern to bridge the gap between LocalStorage and Firebase in the future.

export class StorageAdapter {
    constructor() {
        this.provider = null;
    }

    setProvider(providerInstance) {
        this.provider = providerInstance;
    }

    async saveState(state) {
        if (!this.provider) throw new Error("Storage Provider is not set.");
        return await this.provider.saveState(state);
    }

    async loadState() {
        if (!this.provider) throw new Error("Storage Provider is not set.");
        return await this.provider.loadState();
    }
}
