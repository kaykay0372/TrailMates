import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { Continent } from '../../entities/Continent'

export default class ContinentSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(Continent)
    const items = await repository.find()
    if (items.length > 0) return
    await repository.insert([{ name: 'Asia' }, { name: 'Europe' }, { name: 'South America' }])
  }
}
