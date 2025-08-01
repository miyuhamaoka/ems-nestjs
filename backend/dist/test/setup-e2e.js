"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const testing_1 = require("@nestjs/testing");
const app_module_1 = require("../src/app.module");
const common_1 = require("@nestjs/common");
const global_exception_filter_1 = require("../src/common/filters/global-exception.filter");
beforeAll(async () => {
    const moduleFixture = await testing_1.Test.createTestingModule({
        imports: [app_module_1.AppModule],
    }).compile();
    exports.app = moduleFixture.createNestApplication();
    exports.app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    exports.app.useGlobalFilters(new global_exception_filter_1.GlobalExceptionFilter());
    await exports.app.init();
});
afterAll(async () => {
    if (exports.app) {
        await exports.app.close();
    }
});
//# sourceMappingURL=setup-e2e.js.map