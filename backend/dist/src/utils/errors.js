export class AppError extends Error {
    statusCode;
    constructor(message, statusCode = 400) {
        super(message);
        this.statusCode = statusCode;
    }
}
export function assert(condition, message, statusCode = 400) {
    if (!condition) {
        throw new AppError(message, statusCode);
    }
}
