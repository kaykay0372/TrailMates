import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { Region } from '../../entities/Region'
import { Country } from '../../entities/Country'

export default class RegionSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(Region)
    const items = await repository.find()
    if (items.length > 0) return
    const countries = dataSource.getRepository(Country)
    const es = await countries.findOneOrFail({ where: { id: 1 } })
    const ro = await countries.findOneOrFail({ where: { id: 5 } })
    await repository.insert([
      { name: 'Valencia', country: es },
      { name: 'Santa Cruz de Tenerife', country: es },
      { name: 'Argeș', country: ro },
      { name: 'Brașov', country: ro },
      { name: 'Bucharest', country: ro },
      { name: 'Ilfov', country: ro },
      { name: 'Cluj', country: ro }
    ])
  }
}
