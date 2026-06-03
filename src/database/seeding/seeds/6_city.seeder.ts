import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { City } from '../../entities/City'
import { Region } from '../../entities/Region'
export default class CitySeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(City)
    const items = await repository.find()
    if (items.length > 0) return
    const regions = dataSource.getRepository(Region)
    const valencia = await regions.findOneOrFail({ where: { id: 1 } })
    const santa = await regions.findOneOrFail({ where: { id: 2 } })
    const ag = await regions.findOneOrFail({ where: { id: 3 } })
    const bv = await regions.findOneOrFail({ where: { id: 4 } })
    const b = await regions.findOneOrFail({ where: { id: 5 } })
    const ilf = await regions.findOneOrFail({ where: { id: 6 } })
    const cj = await regions.findOneOrFail({ where: { id: 7 } })
    await repository.insert([
      { name: 'Valencia', region: valencia },
      { name: 'La Orotava', region: santa },
      { name: 'Curtea de Argeș', region: ag },
      { name: 'Brașov', region: bv },
      { name: 'Bucharest', region: b },
      { name: 'Snagov', region: ilf },
      { name: 'Cluj-Napoca', region: cj }
    ])
  }
}
