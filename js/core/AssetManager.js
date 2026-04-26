export class AssetManager {
    constructor() {
        this.images = {};
        this.imagesToLoad = 0;
        this.imagesLoaded = 0;
        this.onReadyCallback = null;
    }

    queueDownload(id, path) {
        this.imagesToLoad++;
        const img = new Image();
        img.onload = () => {
            console.log(`Asset loaded: ${id} from ${path}`);
            this.imagesLoaded++;
            if (this.isDone() && this.onReadyCallback) {
                this.onReadyCallback();
            }
        };
        img.onerror = () => {
            console.error(`Failed to load asset: ${path}`);
            // Still mark as loaded to prevent locking the game loop, but image will be empty
            this.imagesLoaded++;
            if (this.isDone() && this.onReadyCallback) {
                this.onReadyCallback();
            }
        }
        img.src = path;
        this.images[id] = img;
    }

    isDone() {
        return this.imagesLoaded === this.imagesToLoad;
    }

    getAsset(id) {
        return this.images[id];
    }

    onReady(callback) {
        this.onReadyCallback = callback;
        if (this.isDone()) {
            callback();
        }
    }
}
