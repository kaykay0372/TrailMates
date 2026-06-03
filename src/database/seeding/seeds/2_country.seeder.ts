import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { Country } from '../../entities/Country'
import { Continent } from '../../entities/Continent'

export default class CountrySeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(Country)
    const items = await repository.find()
    if (items.length > 0) return
    const continentRepo = dataSource.getRepository(Continent)
    const europe = await continentRepo.findOneOrFail({ where: { id: 2 } })
    const asia = await continentRepo.findOneOrFail({ where: { id: 1 } })
    const sam = await continentRepo.findOneOrFail({ where: { id: 3 } })
    await repository.insert([
      { code: 34, name: 'Spain', continent: europe },
      { code: 60, name: 'Malaysia', continent: asia },
      { code: 34, name: 'Peru', continent: sam },
      { code: 39, name: 'Italy', continent: europe },
      { code: 40, name: 'Romania', continent: europe },
      { code: 86, name: 'Nepal', continent: asia },
      { code: 91, name: 'India', continent: asia },
      { code: 977, name: 'China', continent: asia },
      { code: 33, name: 'France', continent: europe },
      { code: 41, name: 'Switzerland', continent: europe },
      { code: 54, name: 'Argentina', continent: sam }
    ])
  }
}
