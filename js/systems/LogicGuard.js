/**
 * LogicGuard.js
 * A security utility to protect game logic and configuration from tampering.
 * - Deep Freezing of objects (preventing console edits)
 * - Function Integrity Checking (detecting logic modification)
 * - Value Watchdog (detecting illegal stat jumps)
 */

export class LogicGuard {
    constructor() {
        this.functionSignatures = new Map();
        this.valueSnapshots = new Map();
        this.isTampered = false;
        this.onTamper = null;
    }

    /**
     * Recursively freeze an object to prevent any modification.
     */
    deepFreeze(obj) {
        if (!obj || typeof obj !== 'object') return obj;
        
        Object.keys(obj).forEach(name => {
            const prop = obj[name];
            if (prop !== null && typeof prop === 'object') {
                this.deepFreeze(prop);
            }
        });
        
        return Object.freeze(obj);
    }


    /**
     * Register a function for integrity checking.
     * Stores a simple hash of the function's string representation.
     */
    registerFunction(name, fn) {
        if (typeof fn !== 'function') return;
        const signature = this._hashString(fn.toString());
        this.functionSignatures.set(name, { fn, signature });
        console.log(`[LogicGuard] Registered: ${name}`);
    }

    /**
     * Set a callback for when tampering is detected.
     */
    setOnTamper(callback) {
        this.onTamper = callback;
    }

    /**
     * Verify all registered functions.
     * Returns true if everything is intact, false if tampered.
     */
    verify() {
        if (this.isTampered) return false;

        for (const [name, data] of this.functionSignatures) {
            const currentSignature = this._hashString(data.fn.toString());
            if (currentSignature !== data.signature) {
                this.flagTamper(`ฟังก์ชันถูกแก้ไข: ${name}`);
                return false;
            }
        }
        return true;
    }

    /**
     * Simple watchdog for values (e.g., Gold).
     * Compares change since last check against a reasonable max.
     */
    watchValue(key, currentVal, maxAllowedChange) {
        if (!this.valueSnapshots.has(key)) {
            this.valueSnapshots.set(key, currentVal);
            return true;
        }

        const lastVal = this.valueSnapshots.get(key);
        const diff = currentVal - lastVal;

        if (diff > maxAllowedChange) {
            this.flagTamper(`ค่ากระโดดผิดปกติ: ${key} (${diff} > ${maxAllowedChange})`);
            return false;
        }

        this.valueSnapshots.set(key, currentVal);
        return true;
    }

    flagTamper(message) {
        console.error(`[LogicGuard] TAMPER DETECTED: ${message}`);
        this.isTampered = true;
        if (this.onTamper) this.onTamper(message);
    }

    /**
     * Simple string hashing for integrity checks.
     */
    _hashString(str) {
        let hash = 0;
        if (str.length === 0) return hash;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash |= 0; // Convert to 32bit integer
        }
        return hash;
    }
}

export const logicGuard = new LogicGuard();

