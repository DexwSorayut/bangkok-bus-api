import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BusStopsModule } from './bus-stops/bus-stops.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',
      password: 'Sryth007_',
      database: 'bangkok_bus',
      charset: 'utf8mb4',
      autoLoadEntities: true,
      synchronize: true,
    }),
    BusStopsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}