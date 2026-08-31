import { Controller, Get, Query } from '@nestjs/common';
import { BusStopsService } from './bus-stops.service';

@Controller('bus-stops')
export class BusStopsController {
  constructor(private readonly busStopsService: BusStopsService) {}

  @Get()
  getBusStops() {
    return this.busStopsService.getBusStops();
  }

  @Get('import')
  importBusStops() {
    return this.busStopsService.importBusStops();
  }

  @Get('nearby')
  getNearbyBusStops(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
  ) {
    return this.busStopsService.getNearbyBusStops(
      Number(lat),
      Number(lng),
    );
  }
}