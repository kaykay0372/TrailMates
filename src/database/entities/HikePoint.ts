import { Check, Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm'
import { Hike } from './Hike'
import { Location } from './Location'
import { IsNumber, IsBoolean } from 'class-validator'

@Entity()
export class HikePoint {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Hike, (hike) => hike.points, { nullable: false })
  hike: Hike

  /* if starting point then no prior */
  @ManyToOne(() => Location, (location) => location.prior_points, { nullable: true })
  prior_location?: Location

  @ManyToOne(() => Location, (location) => location.points, { nullable: false })
  location: Location

  @Column({
    type: 'tinyint',
    default: 1,
    comment: 'points order inside a hike'
  })
  @IsNumber()
  @Check('sort_order > 0')
  sort_order: number

  @Column({
    type: 'float',
    nullable: true,
    precision: 2,
    comment: 'hikers time average in minutes'
  })
  @IsNumber()
  avg_duration_from_prior: number

  @Column({
    type: 'float',
    nullable: true,
    precision: 2,
    comment: 'hiking distance in meters'
  })
  @IsNumber()
  distance_from_prior: number

  @Column({
    type: 'float',
    nullable: true,
    precision: 2,
    comment: 'hiking distance in meters'
  })
  @IsNumber()
  elevation_gain_from_prior: number

  /**
   * help from one prior location to this location
   */
  @Column('simple-array', { array: true, default: '{}' })
  steps: string[]

  @IsBoolean()
  @Column({ default: false })
  is_start: boolean

  @IsBoolean()
  @Column({ default: false })
  is_end: boolean

  @CreateDateColumn()
  created_at: Date // object creation date
}
