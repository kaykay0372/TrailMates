import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { HikeMember } from '../../entities/HikeMember'
import { Hike } from '../../entities/Hike'
import { User } from '../../entities/User'

export default class HikeMemberSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(HikeMember)
    const items = await repository.find()
    if (items.length > 0) return

    /* get locations required */
    const hikes = dataSource.getRepository(Hike)
    const creators = dataSource.getRepository(User)
    const hike1 = await hikes.findOneOrFail({ where: { id: 1 } })
    const hike2 = await hikes.findOneOrFail({ where: { id: 2 } })
    const hike3 = await hikes.findOneOrFail({ where: { id: 3 } })
    const hike4 = await hikes.findOneOrFail({ where: { id: 4 } })
    const creator4 = await creators.findOneBy({ id: 4 })

    await repository.insert([
      {
        hike: hike1,
        user: creator4,
        status: 'managed'
      },
      {
        hike: hike2,
        user: creator4,
        status: 'managed'
      },
      {
        hike: hike3,
        user: creator4,
        status: 'managed'
      },
      {
        hike: hike4,
        user: creator4,
        status: 'managed'
      }
    ])
  }
}
