import { BusStopsService } from './bus-stops.service';
export declare class BusStopsController {
    private readonly busStopsService;
    constructor(busStopsService: BusStopsService);
    getBusStops(): Promise<import("./bus-stop.entity").BusStop[]>;
    importBusStops(): Promise<{
        message: string;
        total?: undefined;
    } | {
        message: string;
        total: number;
    }>;
    getNearbyBusStops(lat: string, lng: string): Promise<{
        distanceKm: number;
        distanceMeter: number;
        id: number;
        objectId: number;
        gmlId: number;
        specificCode: string;
        location: string;
        savedDate: string;
        name: string;
        latitude: number;
        longitude: number;
    }[]>;
}
