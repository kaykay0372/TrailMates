import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm'
import { Hike } from './Hike'
@Entity()
export class TrailType {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    length: 200
  })
  name: string

  @OneToMany(() => Hike, (hike) => hike.trail_type)
  hikes: Hike[]
}
