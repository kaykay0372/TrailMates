import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from 'typeorm'
import { User } from './User'
import { Region } from './Region'
import { Location } from './Location'

@Entity()
export class City {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    length: 100
  })
  name: string

  @ManyToOne(() => Region, (region) => region.cities)
  region: Region

  @OneToMany(() => User, (user) => user.city)
  users: User[]

  @OneToMany(() => Location, (location) => location.city)
  locations: User[]
}
