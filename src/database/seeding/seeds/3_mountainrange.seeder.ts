import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { MountainRange } from '../../entities/MountainRange'

export default class MountainrangeSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(MountainRange)
    const items = await repository.find()
    if (items.length > 0) return
    await repository.insert([
      { name: 'Himalayas' },
      { name: 'Alps' },
      { name: 'Dolomites' },
      { name: 'Canary Islands' },
      { name: 'Andes' },
      { name: 'Carpathians' }
    ])
  }
}
