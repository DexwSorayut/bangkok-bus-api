import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BusStop } from './bus-stop.entity';

@Injectable()
export class BusStopsService {
  // ป้องกันการ Import ซ้ำพร้อมกันหลายครั้ง
  private isImporting = false;

  constructor(
    @InjectRepository(BusStop)
    private readonly busStopRepository: Repository<BusStop>,
  ) {}

  // ==========================================
  // ดึงข้อมูลจาก BMA API
  // ==========================================
  async getBusStopsFromBMA() {
    const baseUrl =
      'https://cpudgiportal.bangkok.go.th/portal/sharing/servers/c78fec5a0db94d92baef153508e952e1/rest/services/Enterprise_Site_Service/TRANSPORTATION/MapServer/0/query';

    const pageSize = 500;
    let offset = 0;

    const allBusStops: any[] = [];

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

      const response = await this.fetchWithRetry(
        `${baseUrl}?${params.toString()}`,
      );

      const data: any = await response.json();

      if (data.error) {
        throw new Error(JSON.stringify(data.error));
      }

      const features = data.features ?? [];

      console.log(
        `ดึงข้อมูล offset=${offset}, ได้ ${features.length} รายการ`,
      );

      allBusStops.push(...features);

      if (features.length < pageSize) {
        break;
      }

      offset += pageSize;
    }

    return allBusStops;
  }

  // ==========================================
  // Import ข้อมูล BMA ลง MySQL
  // ==========================================
  async importBusStops() {
    // ป้องกันการกด Import ซ้ำ
    if (this.isImporting) {
      return {
        message: 'Import is already running',
      };
    }

    this.isImporting = true;

    try {
      const baseUrl =
        'https://cpudgiportal.bangkok.go.th/portal/sharing/servers/c78fec5a0db94d92baef153508e952e1/rest/services/Enterprise_Site_Service/TRANSPORTATION/MapServer/0/query';

      // ดึงครั้งละ 500 รายการ
      const pageSize = 500;

      let offset = 0;
      let total = 0;

      // ล้างข้อมูลเก่าก่อน Import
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

        const response = await this.fetchWithRetry(
          `${baseUrl}?${params.toString()}`,
        );

        const data: any = await response.json();

        if (data.error) {
          throw new Error(JSON.stringify(data.error));
        }

        const features = data.features ?? [];

        if (features.length === 0) {
          break;
        }

        // แปลงข้อมูลจาก BMA ให้ตรงกับ Entity ของเรา
        const busStops = features.map((feature: any) => {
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

        // บันทึกลง MySQL
        await this.busStopRepository.save(busStops);

        total += busStops.length;

        console.log(
          `Import แล้ว ${total} รายการ (offset=${offset})`,
        );

        // ถ้าได้น้อยกว่า pageSize แสดงว่าเป็นหน้าสุดท้าย
        if (features.length < pageSize) {
          break;
        }

        offset += pageSize;
      }

      return {
        message: 'Import bus stops successfully',
        total,
      };
    } finally {
      // ปลดล็อก Import ไม่ว่าจะสำเร็จหรือ Error
      this.isImporting = false;
    }
  }

  // ==========================================
  // Retry เมื่อ BMA API ตอบ Error / 504
  // ==========================================
  private async fetchWithRetry(
    url: string,
    retries = 3,
  ): Promise<Response> {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const response = await fetch(url);

        if (response.ok) {
          return response;
        }

        console.log(
          `BMA API ตอบ ${response.status} ครั้งที่ ${attempt}/${retries}`,
        );
      } catch (error) {
        console.log(
          `เชื่อมต่อ BMA ไม่สำเร็จ ครั้งที่ ${attempt}/${retries}`,
        );
      }

      if (attempt < retries) {
        const waitTime = attempt * 3000;

        console.log(
          `รอ ${waitTime / 1000} วินาที แล้วลองใหม่...`,
        );

        await new Promise((resolve) =>
          setTimeout(resolve, waitTime),
        );
      }
    }

    throw new Error(
      'BMA API ไม่สามารถตอบสนองได้หลังจากลอง 3 ครั้ง',
    );
  }

  // ==========================================
  // ดึงข้อมูลป้ายรถเมล์ทั้งหมดจาก MySQL
  // ==========================================
  async getBusStops() {
    return this.busStopRepository.find();
  }

  // ==========================================
  // ค้นหาป้ายรถเมล์ใกล้ตำแหน่งที่กำหนด
  // ==========================================
  async getNearbyBusStops(lat: number, lng: number) {
    // ค้นหาภายในรัศมี 5 กิโลเมตร
    const radius = 5;

    const result = await this.busStopRepository
      .createQueryBuilder('busStop')
      .addSelect(
        `
        6371 * ACOS(
          COS(RADIANS(:lat))
          * COS(RADIANS(busStop.latitude))
          * COS(RADIANS(busStop.longitude) - RADIANS(:lng))
          + SIN(RADIANS(:lat))
          * SIN(RADIANS(busStop.latitude))
        )
        `,
        'distance',
      )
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
}

