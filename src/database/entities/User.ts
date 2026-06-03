import {
  BeforeInsert,
  BeforeUpdate,
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm'
import { City } from './City'
import { Hike } from './Hike'
import { HikeMember } from './HikeMember'
import { IsBoolean } from 'class-validator'
import { MountainRange } from './MountainRange'
import { Country } from './Country'
import { Review } from './Review'
import * as bcrypt from 'bcrypt'
import moment from 'moment'
import { randomUUID } from 'node:crypto'

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    length: 100,
    nullable: true
  })
  first_name?: string

  @Column({
    length: 100,
    nullable: true
  })
  last_name?: string

  @Column({
    length: 200,
    nullable: true
  })
  email?: string

  @Column({ type: 'varchar', length: 100, nullable: true })
  password?: string

  @Column({
    length: 16,
    nullable: true
  })
  phone_number?: string

  @Column({
    length: 20,
    nullable: true
  })
  @Check("registration_type in ('email','facebook','google')")
  registration_type!: string

  @Column({
    length: 50,
    nullable: true
  })
  social_user_id: string

  @Column({
    type: 'text',
    nullable: true,
    default: 'generic_avatar.png'
  })
  avatar?: string

  @Column({ default: false })
  @IsBoolean()
  verified: boolean

  @Column({ nullable: true })
  factor?: string

  @Column({ default: false })
  @IsBoolean()
  banned: boolean

  @Column({
    type: 'date',
    nullable: true,
    transformer: {
      from: (value?: string) => (value ? new Date(value) : null),
      to: (value?: Date) => {
        if (!value) return null
        //  format the Date to YYYY-MM-DD
        return moment(value, 'MM/DD/YYYY').format(moment.HTML5_FMT.DATE)
      }
    }
  })
  birth_date?: Date

  @Column({
    type: 'varchar',
    length: 20,
    default: 'beginner'
  })
  @Check("hiking_level in ('beginner', 'intermediate', 'expert')")
  hiking_level: string

  @ManyToOne(() => City, (city) => city.users, { nullable: true })
  city?: City

  @OneToMany(() => Hike, (hike) => hike.created_by)
  hikes: Hike[]

  @ManyToMany(() => MountainRange, (range) => range.users, {
    cascade: true
  })
  @JoinTable()
  favorite_ranges: MountainRange[]

  @ManyToMany(() => Country, (country) => country.users, {
    cascade: true
  })
  @JoinTable()
  favorite_countries: Country[]

  @OneToMany(() => HikeMember, (membership) => membership.user)
  hike_memberships: HikeMember[]

  @OneToMany(() => Review, (review) => review.user_id)
  reviews: Review[]

  @CreateDateColumn()
  created_at: Date // object creation date

  @UpdateDateColumn()
  updated_at: Date // Last updated date

  /* hooks */
  @BeforeInsert()
  @BeforeUpdate()
  async setPassword(password?: string) {
    const pass = password || this.password || this.social_user_id
    console.log(pass, '--before hash password')
    const salt = await bcrypt.genSalt()
    if (password || this.password) {
      this.password = await bcrypt.hash(pass, salt)
      console.log(password, '--encrypted')
    }
  }

  @BeforeInsert()
  setFactor() {
    this.factor = randomUUID()
  }

  /* pseudo-nonimize the user's nane for privacy protection */
  public get name(): string {
    let name = this.first_name
    if (this.last_name) name = ' ' + this.last_name.slice(0, 1) + '.'
    return name
  }

  /*
    adding empty hiking entities
    typeorm entity:create src/entities/Continent
    typeorm entity:create src/entities/Country
    typeorm entity:create src/entities/region
    typeorm entity:create src/entities/city
    typeorm entity:create src/entities/Role
    typeorm entity:create src/entities/User
    typeorm entity:create src/entities/TrailType
    typeorm entity:create src/entities/MountainRange
    typeorm entity:create src/entities/Mountain
    typeorm entity:create src/entities/FavoriteRange
    typeorm entity:create src/entities/FavoriteCountry
    typeorm entity:create src/entities/Location
    typeorm entity:create src/entities/Review
    typeorm entity:create src/entities/Hike
    typeorm entity:create src/entities/HikePoint
    typeorm entity:create src/entities/HikeMember
     */
}
