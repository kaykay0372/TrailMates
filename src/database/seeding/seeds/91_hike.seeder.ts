import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { Hike } from '../../entities/Hike'
import { Location } from '../../entities/Location'
import { TrailType } from '../../entities/TrailType'
import { User } from '../../entities/User'

export default class HikeSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(Hike)
    const items = await repository.find()
    if (items.length > 0) return

    /* get locations required */
    const locations = dataSource.getRepository(Location)
    const types = dataSource.getRepository(TrailType)
    const creators = dataSource.getRepository(User)
    // let locs = await locations.find()
    // console.log(locs, 'found locations')
    const loc2 = await locations.findOneBy({ id: 2 })
    const type1 = await types.findOneBy({ id: 1 })
    const type2 = await types.findOneBy({ id: 2 })
    const creator4 = await creators.findOneBy({ id: 4 })

    const description =
      'Quisque blandit aliquam turpis sed vulputate. Nulla eget lorem neque. Integer ut consectetur risus. ' +
      'Sed odio eros, varius vel nibh nec, porttitor pretium urna. Nam porta fringilla interdum. Nullam ultrices egestas ' +
      'justo nec pellentesque. Praesent at fringilla elit. Mauris sed luctus mauris. Sed lacinia quam ipsum, ' +
      'congue mollis mi lacinia eu. Nunc dapibus eget eros ullamcorper porta. Curabitur aliquam ante non erat porta, ' +
      'ut finibus nibh scelerisque. Mauris pretium vitae dolor a lacinia. Praesent hendrerit tristique euismod. ' +
      'Suspendisse vehicula erat eget blandit bibendum.'

    await repository.insert([
      {
        name: 'Moldoveanu Peak – One Day Hike From Balea Lake in summer',
        start_date: new Date('2024-11-23 08:00:00'),
        end_date: new Date('2024-11-23 21:00:00'),
        image: 'moldoveanu-balea-lake-cottage.jpg',
        description: description,
        hiking_level: 'expert',
        distance: 15200,
        start_location: loc2,
        end_location: loc2,
        trail_type: type2,
        created_by: creator4,
        elevation: 2718,
        max_altitude: 2545,
        avg_duration: 950,
        best_duration: 840,
        worst_duration: 1080
      },
      {
        name: 'Negoiu Peak from Balea Lake in December',
        start_date: new Date('2024-12-11 08:00:00'),
        end_date: new Date('2024-12-11 18:30:00'),
        image: 'negoiu.jpg',
        description: description,
        hiking_level: 'expert',
        distance: 14500,
        start_location: loc2,
        end_location: loc2,
        trail_type: type2,
        created_by: creator4,
        elevation: 1724,
        max_altitude: 2535,
        avg_duration: 750,
        best_duration: 635,
        worst_duration: 890
      },
      {
        name: 'Negoiu Peak from Balea Lake in January',
        start_date: new Date('2025-01-11 08:00:00'),
        end_date: new Date('2025-01-11 18:30:00'),
        image: 'negoiu.jpg',
        description: description,
        hiking_level: 'expert',
        distance: 14500,
        start_location: loc2,
        end_location: loc2,
        trail_type: type1,
        created_by: creator4,
        elevation: 1724,
        max_altitude: 2535,
        avg_duration: 750,
        best_duration: 635,
        worst_duration: 890
      },
      {
        name: 'Negoiu Peak from Balea Lake in February',
        start_date: new Date('2025-02-11 08:00:00'),
        end_date: new Date('2025-02-11 18:30:00'),
        image: 'negoiu.jpg',
        description: description,
        hiking_level: 'expert',
        distance: 14500,
        start_location: loc2,
        end_location: loc2,
        trail_type: type2,
        created_by: creator4,
        elevation: 1724,
        max_altitude: 2535,
        avg_duration: 750,
        best_duration: 635,
        worst_duration: 890
      }
    ])
  }
}
