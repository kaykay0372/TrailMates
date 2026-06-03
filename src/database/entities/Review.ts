import { Check, Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm'
import { Hike } from './Hike'
import { User } from './User'
import { IsNumber } from 'class-validator'

@Entity()
export class Review {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    type: 'tinyint',
    default: 1
  })
  @IsNumber()
  @Check('rating >= 0')
  rating: number

  @Column({
    type: 'text',
    nullable: true
  })
  description: string

  @ManyToOne(() => Hike, (hike) => hike.reviews, { nullable: false })
  hike_id: Hike

  @ManyToOne(() => User, (user) => user.reviews, { nullable: false })
  user_id: User

  @CreateDateColumn()
  created_at: Date // object creation date
}
