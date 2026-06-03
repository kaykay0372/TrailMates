import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm'
import { Country } from './Country'
@Entity()
export class Continent {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    length: 200
  })
  name: string

  @OneToMany(() => Country, (country) => country.continent)
  countries: Country[]
}
