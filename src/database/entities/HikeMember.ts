import { Check, Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm'
import { Hike } from './Hike'
import { User } from './User'
import { IsString } from 'class-validator'

@Entity()
export class HikeMember {
  @PrimaryGeneratedColumn()
  id: number

  @ManyToOne(() => Hike, (hike) => hike.members, { nullable: false })
  hike: Hike

  @ManyToOne(() => User, (user) => user.hike_memberships, { nullable: false })
  user: User

  @Column({
    type: 'varchar',
    length: 20,
    default: 'requested'
  })
  @Check("status in ('requested', 'accepted', 'denied', 'managed')")
  @IsString()
  status: string

  @CreateDateColumn()
  created_at: Date // object creation date

  @UpdateDateColumn()
  updated_at: Date // Last updated date
}
