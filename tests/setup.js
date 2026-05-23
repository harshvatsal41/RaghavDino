import "@testing-library/jest-dom";

global.structuredClone = global.structuredClone || ((value) => JSON.parse(JSON.stringify(value)));
