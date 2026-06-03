import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from 'typeorm'
import { City } from './City'
import { Country } from './Country'

@Entity()
export class Region {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    length: 100
  })
  name: string

  @ManyToOne(() => Country, (country) => country.regions)
  country: Country

  @OneToMany(() => City, (city) => city.region)
  cities: City[]
}
