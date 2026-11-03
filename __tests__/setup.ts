import '@testing-library/jest-dom';

// Mock window.location for redirect tests
const mockLocation = {
    href: '',
    pathname: '/',
    includes: (s: string) => mockLocation.pathname.includes(s),
};

Object.defineProperty(window, 'location', {
    value: mockLocation,
    writable: true,
});

// Mock localStorage
const localStorageMock = {
    store: {} as Record<string, string>,
    getItem: function (key: string) {
        return this.store[key] || null;
    },
    setItem: function (key: string, value: string) {
        this.store[key] = value;
    },
    removeItem: function (key: string) {
        delete this.store[key];
    },
    clear: function () {
        this.store = {};
    },
};

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
    writable: true,
});

// Mock CustomEvent and dispatchEvent for rate limit events
global.CustomEvent = class CustomEvent extends Event {
    detail: any;
    constructor(type: string, options?: CustomEventInit) {
        super(type);
        this.detail = options?.detail;
    }
} as any;
