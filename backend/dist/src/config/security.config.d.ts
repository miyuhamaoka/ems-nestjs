declare const _default: (() => {
    helmet: {
        contentSecurityPolicy: {
            directives: {
                defaultSrc: string[];
                styleSrc: string[];
                scriptSrc: string[];
                imgSrc: string[];
                connectSrc: string[];
                fontSrc: string[];
                objectSrc: string[];
                mediaSrc: string[];
                frameSrc: string[];
            };
        };
        hsts: {
            maxAge: number;
            includeSubDomains: boolean;
            preload: boolean;
        };
        noSniff: boolean;
        xssFilter: boolean;
        referrerPolicy: {
            policy: string;
        };
    };
    rateLimit: {
        windowMs: number;
        max: number;
        message: {
            success: boolean;
            error: {
                statusCode: number;
                errorCode: string;
                message: string;
                timestamp: string;
            };
        };
        standardHeaders: boolean;
        legacyHeaders: boolean;
    };
    cors: {
        origin: string[];
        credentials: boolean;
        methods: string[];
        allowedHeaders: string[];
        exposedHeaders: string[];
        maxAge: number;
    };
    throttler: {
        ttl: number;
        limit: number;
    };
}) & import("@nestjs/config").ConfigFactoryKeyHost<{
    helmet: {
        contentSecurityPolicy: {
            directives: {
                defaultSrc: string[];
                styleSrc: string[];
                scriptSrc: string[];
                imgSrc: string[];
                connectSrc: string[];
                fontSrc: string[];
                objectSrc: string[];
                mediaSrc: string[];
                frameSrc: string[];
            };
        };
        hsts: {
            maxAge: number;
            includeSubDomains: boolean;
            preload: boolean;
        };
        noSniff: boolean;
        xssFilter: boolean;
        referrerPolicy: {
            policy: string;
        };
    };
    rateLimit: {
        windowMs: number;
        max: number;
        message: {
            success: boolean;
            error: {
                statusCode: number;
                errorCode: string;
                message: string;
                timestamp: string;
            };
        };
        standardHeaders: boolean;
        legacyHeaders: boolean;
    };
    cors: {
        origin: string[];
        credentials: boolean;
        methods: string[];
        allowedHeaders: string[];
        exposedHeaders: string[];
        maxAge: number;
    };
    throttler: {
        ttl: number;
        limit: number;
    };
}>;
export default _default;
