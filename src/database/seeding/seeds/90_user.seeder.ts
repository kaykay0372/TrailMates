import { Seeder } from 'typeorm-extension'
import { DataSource, In } from 'typeorm'
import { User } from '../../entities/User'
import { City } from '../../entities/City'
import { MountainRange } from '../../entities/MountainRange'
import { Country } from '../../entities/Country'
//ts-node src/seeding/seeds/90_user.seeder.ts
export default class UserSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(User)
    const items = await repository.find()
    if (items.length > 0) return
    const cities = dataSource.getRepository(City)
    const countries = dataSource.getRepository(Country)
    const ranges = dataSource.getRepository(MountainRange)
    await repository.insert([
      {
        first_name: 'Lara',
        email: 'lara.bellatin@gmail.com',
        phone_number: null,
        city: null
      },
      {
        first_name: 'Luca',
        email: 'lucagallianimail@gmail.com',
        phone_number: null,
        city: null
      },
      {
        first_name: 'Kayleigh',
        email: 'kayleighannamaria@gmail.com',
        phone_number: null,
        city: null
      },
      {
        first_name: 'Carmen',
        email: 'carmen@tech-it-up.com',
        phone_number: '+40799227636',
        city: await cities.findOneBy({ id: 5 }),
        favorite_ranges: await ranges.findBy({ id: In([4, 3]) }),
        favorite_countries: await countries.findBy({ id: In([4, 6]) })
      }
    ])
  }
}
