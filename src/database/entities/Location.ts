import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import { Hike } from './Hike'
import { HikePoint } from './HikePoint'
import { Mountain } from './Mountain'
import { City } from './City'

@Entity()
export class Location {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    length: 100
  })
  name: string

  @Column({
    length: 100,
    nullable: true
  })
  category: string

  @Column({
    type: 'float',
    precision: 20
  })
  longitude?: number

  @Column({
    type: 'float',
    precision: 20
  })
  latitude?: number

  @Column({
    type: 'float',
    precision: 2,
    nullable: true
  })
  elevation?: number

  @Column({
    type: 'text',
    nullable: true
  })
  address?: string

  @Column({
    type: 'text',
    nullable: true
  })
  place_id?: string

  @Column({
    type: 'text',
    nullable: true
  })
  formatted?: string

  @ManyToOne(() => Mountain, (mountain) => mountain.locations, { nullable: true })
  mountain?: Mountain

  @ManyToOne(() => City, (city) => city.locations)
  city?: City

  @OneToMany(() => Hike, (hike) => hike.start_location)
  starting_hikes?: Hike[]

  @OneToMany(() => Hike, (hike) => hike.end_location)
  ending_hikes?: Hike[]

  @CreateDateColumn()
  created_at: Date // object creation date

  @OneToMany(() => HikePoint, (hike) => hike.prior_location)
  prior_points?: HikePoint[]

  @OneToMany(() => HikePoint, (hike) => hike.location)
  points?: HikePoint[]
}
