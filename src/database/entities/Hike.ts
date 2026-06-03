import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm'
import { User } from './User'
import { TrailType } from './TrailType'
import { Location } from './Location'
import { HikePoint } from './HikePoint'
import { IsNumber, IsString } from 'class-validator'
import { HikeMember } from './HikeMember'
import { Review } from './Review'
import moment from 'moment/moment'

@Entity()
export class Hike {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    length: 255
  })
  @IsString()
  name: string

  @Column({
    type: 'text',
    nullable: true
  })
  image: string

  @Column({
    type: 'text',
    nullable: true
  })
  description: string

  @CreateDateColumn()
  created_at: Date // object creation date

  @UpdateDateColumn()
  updated_at: Date // Last updated date

  @Column({
    type: 'datetime',
    transformer: {
      from: (value?: string) => new Date(value),
      to: (value?: Date) => {
        if (!value) return null
        return moment(value, 'MM/DD/YYYY hh:mm:ss').format('YYYY-MM-DD hh:mm:ss')
      }
    },
    comment: 'hike plan start',
    nullable: true
  })
  start_date: Date

  @Column({
    type: 'datetime',
    transformer: {
      from: (value?: string) => new Date(value),
      to: (value?: Date) => {
        if (!value) return null
        return moment(value, 'MM/DD/YYYY hh:mm:ss').format('YYYY-MM-DD hh:mm:ss') //  format the Date to YYYY-MM-DD
      }
    },
    comment: 'hike plan end',
    nullable: true
  })
  end_date: Date

  @Column({
    type: 'datetime',
    transformer: {
      from: (value?: string) => new Date(value),
      to: (value?: Date) => {
        if (!value) return null
        return moment(value, 'MM/DD/YYYY').format('YYYY-MM-DD hh:mm:ss') //  format the Date to YYYY-MM-DD
      }
    },
    comment: 'hike actual start',
    nullable: true
  })
  started_on: Date

  @Column({
    type: 'datetime',
    transformer: {
      from: (value?: string) => new Date(value),
      to: (value?: Date) => {
        if (!value) return null
        return moment(value, 'MM/DD/YYYY').format('YYYY-MM-DD hh:mm:ss') //  format the Date to YYYY-MM-DD
      }
    },
    comment: 'hike actual end',
    nullable: true
  })
  completed_on: Date

  @Column({
    type: 'varchar',
    length: 20,
    default: 'beginner'
  })
  @Check("hiking_level in ('beginner', 'intermediate', 'expert')")
  hiking_level: string

  @Column({
    type: 'float',
    default: 0.0,
    precision: 2,
    comment: 'hikers time average considering that a group can split and register different durations'
  })
  @Check('avg_duration >= 0')
  avg_duration: number

  @Column({
    type: 'float',
    default: 0.0,
    precision: 2,
    comment: 'best duration from a hiker [participant end - start]'
  })
  @IsNumber()
  @Check('best_duration >= 0')
  best_duration: number

  @Column({
    type: 'float',
    default: 0.0,
    precision: 2,
    comment: 'worst duration from a hiker [participant end - start]'
  })
  @IsNumber()
  @Check('worst_duration >= 0')
  worst_duration: number

  @Column({
    type: 'float',
    default: 0.0,
    precision: 2,
    comment: 'avg elevation in meters'
  })
  @IsNumber()
  @Check('elevation >= 0')
  elevation: number

  @IsNumber()
  // @Check("elevation_loss <= 0")
  elevation_loss?: number

  @Column({
    type: 'float',
    default: 0.0,
    precision: 2,
    comment: 'avg altitude in meters'
  })
  @IsNumber()
  @Check('max_altitude >= 0')
  max_altitude: number

  @Column({
    type: 'float',
    default: 0.0,
    precision: 2,
    comment: 'avg hikes distance in meters'
  })
  @IsNumber()
  distance: number

  @Column({
    type: 'varchar',
    length: 20,
    default: 'created'
  })
  @Check("status in ('created', 'opened', 'closed', 'cancelled', 'started', 'completed')")
  @IsString()
  status: string

  @Column({
    type: 'varchar',
    length: 20,
    default: 'private',
    comment: "['public', 'invitation', 'private']"
  })
  @IsString()
  privacy_type: string

  @ManyToOne(() => User, (user) => user.hikes, { nullable: true })
  created_by?: User

  @ManyToOne(() => TrailType, (type) => type.hikes, { nullable: true })
  trail_type?: TrailType

  @ManyToOne(() => Location, (location) => location.starting_hikes, { nullable: true })
  start_location?: Location

  @ManyToOne(() => Location, (location) => location.ending_hikes, { nullable: true })
  end_location?: Location

  @OneToMany(() => HikePoint, (point) => point.hike, { nullable: true })
  points?: HikePoint[]

  @OneToMany(() => HikeMember, (point) => point.hike, { nullable: true })
  members?: HikeMember[]

  @OneToMany(() => Review, (review) => review.hike_id, { nullable: true })
  reviews?: Review[]
}
