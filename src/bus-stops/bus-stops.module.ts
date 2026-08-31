import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusStopsController } from './bus-stops.controller';
import { BusStopsService } from './bus-stops.service';
import { BusStop } from './bus-stop.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BusStop])],
  controllers: [BusStopsController],
  providers: [BusStopsService],
})
export class BusStopsModule {}