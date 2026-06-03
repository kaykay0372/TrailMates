import { Entity, Column, PrimaryGeneratedColumn, ManyToMany, JoinTable, OneToMany } from 'typeorm'
import { Country } from './Country'
import { Mountain } from './Mountain'
import { User } from './User'
@Entity()
export class MountainRange {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    length: 200
  })
  name: string

  @ManyToMany(() => Country, (country) => country.ranges)
  @JoinTable()
  countries: Country[]

  @ManyToMany(() => User, (user) => user.favorite_ranges)
  @JoinTable()
  users: User[]

  @OneToMany(() => Mountain, (mountain) => mountain.range)
  mountains: Mountain[]
}
