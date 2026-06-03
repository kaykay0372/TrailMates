import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { Mountain } from '../../entities/Mountain'
import { MountainRange } from '../../entities/MountainRange'
import { Country } from '../../entities/Country'

export default class MountainSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(Mountain)
    const items = await repository.find()
    if (items.length > 0) return

    const countries = dataSource.getRepository(Country)
    const ranges = dataSource.getRepository(MountainRange)
    const es = await countries.findOneOrFail({ where: { id: 1 } })
    const pr = await countries.findOneOrFail({ where: { id: 3 } })
    const ro = await countries.findOneOrFail({ where: { id: 5 } })
    const it = await countries.findOneOrFail({ where: { id: 4 } })
    const ind = await countries.findOneOrFail({ where: { id: 7 } })
    const ch = await countries.findOneOrFail({ where: { id: 8 } })
    const fr = await countries.findOneOrFail({ where: { id: 9 } })
    const sw = await countries.findOneOrFail({ where: { id: 10 } })
    const ag = await countries.findOneOrFail({ where: { id: 11 } })
    const r1 = await ranges.findOneOrFail({ where: { id: 1 } })
    const r2 = await ranges.findOneOrFail({ where: { id: 2 } })
    const r3 = await ranges.findOneOrFail({ where: { id: 3 } })
    const r4 = await ranges.findOneOrFail({ where: { id: 4 } })
    const r5 = await ranges.findOneOrFail({ where: { id: 5 } })
    const r6 = await ranges.findOneOrFail({ where: { id: 6 } })
    await repository.insert([
      { name: 'Teide', range: r4, country: es },
      { name: 'Bucegi', range: r6, country: ro },
      { name: 'Făgăraș', range: r6, country: ro },
      { name: 'Cortina d’Ampezzo', range: r3, country: it },
      { name: 'South Tyrol', range: r3, country: it },
      { name: 'Alpe di Suisi', range: r3, country: it },
      { name: 'Tre Cime di Lavaredo', range: r3, country: it },
      { name: 'Everest', range: r1, country: ch },
      { name: 'K2', range: r1, country: ch },
      { name: 'Kangchenjunga', range: r1, country: ind },
      { name: 'Manaslu', range: r1, country: ind },
      { name: 'Mont Blanc', range: r2, country: fr },
      { name: 'Dom', range: r2, country: sw },
      { name: 'Aconcagua', range: r5, country: ag },
      { name: 'Huascarán', range: r5, country: pr }
    ])
  }
}
