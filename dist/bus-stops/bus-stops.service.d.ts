import { Repository } from 'typeorm';
import { BusStop } from './bus-stop.entity';
export declare class BusStopsService {
    private readonly busStopRepository;
    private isImporting;
    constructor(busStopRepository: Repository<BusStop>);
    getBusStopsFromBMA(): Promise<any[]>;
    importBusStops(): Promise<{
        message: string;
        total?: undefined;
    } | {
        message: string;
        total: number;
    }>;
    private fetchWithRetry;
    getBusStops(): Promise<BusStop[]>;
    getNearbyBusStops(lat: number, lng: number): Promise<{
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
