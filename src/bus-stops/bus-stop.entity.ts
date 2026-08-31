import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('bus_stops')
export class BusStop {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  objectId: number;

  @Column()
  gmlId: number;

  @Column({ length: 254 })
  specificCode: string;

  @Column({ length: 254 })
  location: string;

  @Column({ length: 50 })
  savedDate: string;

  @Column({ length: 254 })
  name: string;

  @Column('double')
  latitude: number;

  @Column('double')
  longitude: number;
}