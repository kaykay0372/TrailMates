import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm'
import { IsString } from 'class-validator'
import { Location } from './Location'
import { MountainRange } from './MountainRange'
import { Country } from './Country'

@Entity()
export class Mountain {
  @PrimaryGeneratedColumn()
  id: number

  @IsString()
  @Column({
    length: 100
  })
  name: string

  @ManyToOne(() => MountainRange, (range) => range.mountains)
  range: MountainRange

  @ManyToOne(() => Country, (country) => country.mountains)
  country: Country

  @CreateDateColumn()
  created_at: Date // object creation date

  @OneToMany(() => Location, (location) => location.mountain)
  locations?: Location[]
}
