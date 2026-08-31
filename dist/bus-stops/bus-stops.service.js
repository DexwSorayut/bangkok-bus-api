"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusStopsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const bus_stop_entity_1 = require("./bus-stop.entity");
let BusStopsService = class BusStopsService {
    busStopRepository;
    isImporting = false;
    constructor(busStopRepository) {
        this.busStopRepository = busStopRepository;
    }
    async getBusStopsFromBMA() {
        const baseUrl = 'https://cpudgiportal.bangkok.go.th/portal/sharing/servers/c78fec5a0db94d92baef153508e952e1/rest/services/Enterprise_Site_Service/TRANSPORTATION/MapServer/0/query';
        const pageSize = 500;
        let offset = 0;
        const allBusStops = [];
        while (true) {
            const params = new URLSearchParams({
                where: '1=1',
                outFields: '*',
                returnGeometry: 'false',
                resultOffset: offset.toString(),
                resultRecordCount: pageSize.toString(),
                f: 'json',
            });
            console.log(`กำลังดึง BMA offset=${offset}`);
            const response = await this.fetchWithRetry(`${baseUrl}?${params.toString()}`);
            const data = await response.json();
            if (data.error) {
                throw new Error(JSON.stringify(data.error));
            }
            const features = data.features ?? [];
            console.log(`ดึงข้อมูล offset=${offset}, ได้ ${features.length} รายการ`);
            allBusStops.push(...features);
            if (features.length < pageSize) {
                break;
            }
            offset += pageSize;
        }
        return allBusStops;
    }
    async importBusStops() {
        if (this.isImporting) {
            return {
                message: 'Import is already running',
            };
        }
        this.isImporting = true;
        try {
            const baseUrl = 'https://cpudgiportal.bangkok.go.th/portal/sharing/servers/c78fec5a0db94d92baef153508e952e1/rest/services/Enterprise_Site_Service/TRANSPORTATION/MapServer/0/query';
            const pageSize = 500;
            let offset = 0;
            let total = 0;
            await this.busStopRepository.clear();
            while (true) {
                const params = new URLSearchParams({
                    where: '1=1',
                    outFields: '*',
                    returnGeometry: 'false',
                    resultOffset: offset.toString(),
                    resultRecordCount: pageSize.toString(),
                    f: 'json',
                });
                console.log(`กำลังดึง BMA offset=${offset}`);
                const response = await this.fetchWithRetry(`${baseUrl}?${params.toString()}`);
                const data = await response.json();
                if (data.error) {
                    throw new Error(JSON.stringify(data.error));
                }
                const features = data.features ?? [];
                if (features.length === 0) {
                    break;
                }
                const busStops = features.map((feature) => {
                    const attributes = feature.attributes;
                    return {
                        objectId: attributes.OBJECTID,
                        gmlId: attributes.GML_ID,
                        specificCode: attributes.SPECIFIC_C,
                        location: attributes.LOCATION,
                        savedDate: attributes.SAVED_DATE,
                        name: attributes.NAME,
                        latitude: attributes.LAT,
                        longitude: attributes.LONG_,
                    };
                });
                await this.busStopRepository.save(busStops);
                total += busStops.length;
                console.log(`Import แล้ว ${total} รายการ (offset=${offset})`);
                if (features.length < pageSize) {
                    break;
                }
                offset += pageSize;
            }
            return {
                message: 'Import bus stops successfully',
                total,
            };
        }
        finally {
            this.isImporting = false;
        }
    }
    async fetchWithRetry(url, retries = 3) {
        for (let attempt = 1; attempt <= retries; attempt++) {
            try {
                const response = await fetch(url);
                if (response.ok) {
                    return response;
                }
                console.log(`BMA API ตอบ ${response.status} ครั้งที่ ${attempt}/${retries}`);
            }
            catch (error) {
                console.log(`เชื่อมต่อ BMA ไม่สำเร็จ ครั้งที่ ${attempt}/${retries}`);
            }
            if (attempt < retries) {
                const waitTime = attempt * 3000;
                console.log(`รอ ${waitTime / 1000} วินาที แล้วลองใหม่...`);
                await new Promise((resolve) => setTimeout(resolve, waitTime));
            }
        }
        throw new Error('BMA API ไม่สามารถตอบสนองได้หลังจากลอง 3 ครั้ง');
    }
    async getBusStops() {
        return this.busStopRepository.find();
    }
    async getNearbyBusStops(lat, lng) {
        const radius = 5;
        const result = await this.busStopRepository
            .createQueryBuilder('busStop')
            .addSelect(`
        6371 * ACOS(
          COS(RADIANS(:lat))
          * COS(RADIANS(busStop.latitude))
          * COS(RADIANS(busStop.longitude) - RADIANS(:lng))
          + SIN(RADIANS(:lat))
          * SIN(RADIANS(busStop.latitude))
        )
        `, 'distance')
            .setParameters({
            lat,
            lng,
        })
            .getRawAndEntities();
        return result.entities
            .map((busStop, index) => {
            const distanceKm = Number(result.raw[index].distance);
            return {
                ...busStop,
                distanceKm: Number(distanceKm.toFixed(3)),
                distanceMeter: Math.round(distanceKm * 1000),
            };
        })
            .filter((busStop) => busStop.distanceKm <= radius)
            .sort((a, b) => a.distanceKm - b.distanceKm);
    }
};
exports.BusStopsService = BusStopsService;
exports.BusStopsService = BusStopsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(bus_stop_entity_1.BusStop)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], BusStopsService);
//# sourceMappingURL=bus-stops.service.js.map