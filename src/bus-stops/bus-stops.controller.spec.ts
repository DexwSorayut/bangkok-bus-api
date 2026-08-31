import { Test, TestingModule } from '@nestjs/testing';
import { BusStopsController } from './bus-stops.controller';

describe('BusStopsController', () => {
  let controller: BusStopsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BusStopsController],
    }).compile();

    controller = module.get<BusStopsController>(BusStopsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
