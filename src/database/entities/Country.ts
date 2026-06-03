import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, ManyToMany } from 'typeorm'
import { Continent } from './Continent'
import { Region } from './Region'
import { MountainRange } from './MountainRange'
import { Mountain } from './Mountain'
import { User } from './User'

@Entity()
export class Country {
  @PrimaryGeneratedColumn()
  id: number

  @Column()
  code?: number

  @Column({
    length: 4,
    nullable: true
  })
  short_name?: string

  @Column({
    length: 100
  })
  name: string

  @ManyToOne(() => Continent, (continent) => continent.countries)
  continent?: Continent

  @OneToMany(() => Region, (region) => region.country)
  regions?: Region[]

  @OneToMany(() => Mountain, (mountain) => mountain.country)
  mountains?: Mountain[]

  @ManyToMany(() => MountainRange, (range) => range.countries)
  ranges?: MountainRange[]

  @ManyToMany(() => User, (user) => user.favorite_countries)
  users?: User[]
}
