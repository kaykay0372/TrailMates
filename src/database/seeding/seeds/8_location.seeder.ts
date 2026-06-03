import { Seeder } from 'typeorm-extension'
import { DataSource } from 'typeorm'
import { Location } from '../../entities/Location'
import { Mountain } from '../../entities/Mountain'

export default class LocationSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const repository = dataSource.getRepository(Location)
    const items = await repository.find()
    if (items.length > 0) return
    const mountains = dataSource.getRepository(Mountain)
    const teide = await mountains.findOneOrFail({ where: { id: 1 } })
    const fagaras = await mountains.findOneOrFail({ where: { id: 3 } })
    const cortina = await mountains.findOneOrFail({ where: { id: 4 } })
    const tyrol = await mountains.findOneOrFail({ where: { id: 5 } })
    await repository.insert([
      { name: 'El Teide Peak', mountain: teide, latitude: 28.2723565, longitude: -16.6528292, elevation: 3715 },
      { name: 'Balea Lake', mountain: fagaras, latitude: 45.6032948, longitude: 24.615806, elevation: 2042 },
      { name: 'Capra Saddle', mountain: fagaras, latitude: 45.6014581, longitude: 24.6214194, elevation: 2315 },
      { name: 'Capra Lake', mountain: fagaras, latitude: 45.6014581, longitude: 24.6214194, elevation: 2315 },
      { name: 'Moldoveanu Peak', mountain: fagaras, latitude: 45.5997808, longitude: 24.7258269, elevation: 2545 },
      { name: 'Negoiu Peak', mountain: fagaras, latitude: 45.5851438, longitude: 24.552952, elevation: 2535 },
      { name: 'Podragului Saddle', mountain: fagaras, latitude: 45.603983, longitude: 24.6795092, elevation: 2462 },
      { name: 'Viștea Mare', mountain: fagaras, latitude: 45.6029959, longitude: 24.7257293, elevation: 2527 },
      {
        name: 'Tofana De Mezzo',
        mountain: cortina,
        latitude: 46.55041217937502,
        longitude: 12.066580818799448,
        elevation: 3244
      },
      { name: 'Seceda', mountain: tyrol, latitude: 46.5984979008533, longitude: 11.724382426241382, elevation: 2500 },
      {
        name: 'Cinque Torri',
        mountain: cortina,
        latitude: 46.51007323665219,
        longitude: 12.051781326159697,
        elevation: 2361
      }
    ])
  }
}
