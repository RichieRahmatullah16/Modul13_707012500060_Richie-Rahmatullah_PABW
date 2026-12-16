import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { createCorsOriginValidator } from './common/cors';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Semua endpoint diawali /api, sama seperti Laravel
  app.setGlobalPrefix('api');

  // Mengizinkan ReactJS (localhost:5173 atau port fallback Vite seperti 5174) mengakses API
  app.enableCors({
    origin: createCorsOriginValidator(process.env.FRONTEND_URL),
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  await app.listen(process.env.PORT || 3000);
}
bootstrap();
