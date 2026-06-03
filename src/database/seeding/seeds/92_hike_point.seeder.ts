import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { HikePoint } from '../../entities/HikePoint'
import { Hike } from '../../entities/Hike'
import { Location } from '../../entities/Location'

export default class HikePointSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(HikePoint)
    const items = await repository.find()
    if (items.length > 0) return

    /* get locations required */
    const hikes = dataSource.getRepository(Hike)
    const locations = dataSource.getRepository(Location)
    // let loc1 = await locations.findOneOrFail({where: {id: 1}})
    const loc2 = await locations.findOneOrFail({ where: { id: 2 } })
    const loc3 = await locations.findOneOrFail({ where: { id: 3 } })
    const loc7 = await locations.findOneOrFail({ where: { id: 7 } })
    const loc6 = await locations.findOneOrFail({ where: { id: 6 } })
    const hike1 = await hikes.findOneOrFail({ where: { id: 1 } })

    await repository.insert([
      {
        hike: hike1,
        prior_location: loc2,
        location: loc2,
        sort_order: 1,
        avg_duration_from_prior: 0,
        distance_from_prior: 0,
        is_start: true,
        is_end: false
      },
      {
        hike: hike1,
        prior_location: loc2,
        location: loc3,
        sort_order: 2,
        avg_duration_from_prior: 30,
        distance_from_prior: 1600,
        is_start: false,
        is_end: false
      },
      {
        hike: hike1,
        prior_location: loc3,
        location: loc7,
        sort_order: 3,
        avg_duration_from_prior: 194,
        distance_from_prior: 6600,
        is_start: false,
        is_end: false
      },
      {
        hike: hike1,
        prior_location: loc7,
        location: loc6,
        sort_order: 4,
        avg_duration_from_prior: 180,
        distance_from_prior: 4900,
        is_start: false,
        is_end: false
      },
      {
        hike: hike1,
        prior_location: loc6,
        location: loc2,
        sort_order: 5,
        avg_duration_from_prior: 420,
        distance_from_prior: 12900,
        is_start: false,
        is_end: true
      }
    ])
  }
}
