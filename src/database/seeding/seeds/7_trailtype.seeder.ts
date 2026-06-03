import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { TrailType } from '../../entities/TrailType'

export default class TrailTypeSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(TrailType)
    const items = await repository.find()
    if (items.length > 0) return
    await repository.insert([{ name: 'circular' }, { name: 'out & back' }, { name: 'different start & ending' }])
  }
}
