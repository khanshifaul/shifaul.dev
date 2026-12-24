// src/main.ts
import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import cookieParser from 'cookie-parser';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { CsrfMiddleware } from './common/middleware/csrf.middleware';
import { UrlConfigService } from './config/url.config';
import { SwaggerService } from './swagger/swagger.service';
import { LoggerService } from './utils/logger/logger.service';

export async function createApp(): Promise<NestNodeApplication> {
  const app = await NestFactory.create<NestNodeApplication>(
    AppModule,
    new NodeAdapter({
      // Vercel terminates TLS at its proxy.
      trustProxy: true,
    }),
  );

  // Enable cookie parser (required for csrf-csrf)
  app.use(cookieParser());

  // Apply CSRF middleware
  const csrfMiddleware = app.get(CsrfMiddleware);
  app.use((req, res, next) => csrfMiddleware.use(req, res, next));

  // Set global prefix
  app.setGlobalPrefix('api', {
    exclude: [
      { path: '', method: RequestMethod.ALL }, // Exclude root path
    ],
  });

  // Get config service
  const configService = app.get(ConfigService);

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global filters
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global interceptors
  app.useGlobalInterceptors(
    new LoggingInterceptor(configService),
    new ResponseInterceptor(),
  );

  // CORS
  const urlConfigService = new UrlConfigService(configService);
  const corsOrigins = urlConfigService.getCorsOrigins();

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-API-Key',
    ],
  });

  // Create SwaggerService instance and initialize
  const swaggerService = new SwaggerService(configService, app);
  swaggerService.onModuleInit();

  return app;
}

async function bootstrap() {
  const app = await createApp();

  const configService = app.get(ConfigService);
  const port = configService.get('port', 4000);
  await app.listen(port);

  const logger = app.get(LoggerService);
  logger.info(
    `🚀 Application is running on: http://localhost:${port}`,
    'Application',
  );
  logger.info(
    `🚀 Swagger is running on: http://localhost:${port}/api/docs`,
    'Application',
  );
}

// Vercel Functions invoke the default export directly. Initialize the Nest
// app once per warm instance and route native node:http requests through the
// NodeAdapter router without opening a listening port.
let appPromise: Promise<NestNodeApplication> | null = null;

function getApp(): Promise<NestNodeApplication> {
  if (!appPromise) {
    appPromise = createApp().then(async (app) => {
      await app.init();
      return app;
    });
  }
  return appPromise;
}

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  const app = await getApp();
  const router = app.getHttpAdapter().getInstance() as (
    request: IncomingMessage,
    response: ServerResponse,
  ) => void;

  const { promise, resolve } = Promise.withResolvers<void>();
  res.once('finish', resolve);
  res.once('close', resolve);
  router(req, res);
  await promise;
}

if (!process.env.VERCEL) {
  bootstrap();
}
