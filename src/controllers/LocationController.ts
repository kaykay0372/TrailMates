import { Request, Response } from 'express'
import { source } from '../data-source'
import { Location } from '../database/entities/Location'
import { CityController } from './CityController'
import { Mountain } from '../database/entities/Mountain'
import { City } from '../database/entities/City'

const Rep = source.getRepository(Location)

export class LocationController {
  static async all() {
    return await Rep.find()
  }

  static async findOrCreate(data: any, mountain?: Mountain | null) {
    console.log(data, '--location data ')
    /* check if country exists */
    let item = await Rep.findOneBy({
      place_id: data.place_id
    })
    if (item instanceof Location) return item
    //todo store location's elevation too

    item = new Location()
    item.name = data.name
    item.formatted = data.formatted
    item.address = data.address
    item.category = data.category
    item.longitude = data.lon //24.61704918846154
    item.latitude = data.lat //45.60331445
    item.place_id = data.place_id //51357784eff69d38405924fa6b6839cd4640f00102f901ec1b081400000000c0020192030b42c3a26c6561204c616b65
    /* create city if missing, create country from details.country, then a county from details.county and lastly assign the city */
    const c = await CityController.findOrCreateFromPoint(data)
    console.log('--found/created city =', c)
    if (c instanceof City) item.city = c
    if (mountain) item.mountain = mountain
    Rep.create(item)
    await Rep.insert(item)
    console.log('--created loc.id =', item.id)
    return item
  }

  static async selectNames(req: { query: { q: string }; params: { city: any; mountain: any } }) {
    const qb = Rep.createQueryBuilder('location')
      .leftJoin('location.city', 'city')
      .leftJoin('location.mountain', 'mountain')
      .select('location.id', 'id')
      .addSelect('location.name', 'text')

    if (req.query && req.query.q) qb.where('location.name like :q', { q: '%' + req.query.q + '%' })

    if (req.params.city) qb.andWhere('city.id = :ci', { ci: req.params.city })

    if (req.params.mountain) qb.andWhere('mountain.id = :mo', { mo: req.params.mountain })

    return await qb.orderBy('location.name', 'ASC').getRawMany()
  }

  static async serialize(req: { query: { q: string }; params: { city: any; mountain: any } }) {
    const qb = Rep.createQueryBuilder('location')
      .leftJoin('location.city', 'city')
      .leftJoin('location.mountain', 'mountain')
      .select('location.id', 'id')
      .addSelect('location.name', 'name')
      .addSelect('location.longitude', 'longitude')
      .addSelect('location.latitude', 'latitude')
      .addSelect('location.elevation', 'elevation')
      .addSelect('location.address', 'address')
      .addSelect('city.id', 'city')
      .addSelect('mountain.id', 'mountain')

    if (req) {
      if (req.query && req.query.q) qb.where('location.name like :q', { q: '%' + req.query.q + '%' })

      if (req.params.city) qb.andWhere('city.id = :ci', { ci: req.params.city })

      if (req.params.mountain) qb.andWhere('mountain.id = :mo', { mo: req.params.mountain })
    }

    return await qb.orderBy('location.name', 'ASC').getRawMany()
  }

  static async renderAll(req: Request, res: Response) {
    const items = await Rep.find()
    return res.status(200).json({
      data: items
    })
  }

  static async create(req: Request, res: Response) {
    const { name } = req.body
    const item = new Location()
    item.name = name
    await Rep.save(item)
    return res.status(200).json({ message: 'TrailType created successfully', item })
  }

  static async update(req: Request, res: Response) {
    const { id } = req.params
    const { name } = req.body
    const item = await Rep.findOne({
      where: { id: parseInt(id) }
    })
    item.name = name
    await Rep.save(item)
    return res.status(200).json({ message: 'TrailType updated successfully', item })
  }

  static async remove(req: Request, res: Response) {
    const { id } = req.params
    const item = await Rep.findOne({
      where: { id: parseInt(id) }
    })
    await Rep.remove(item)
    return res.status(200).json({ message: 'TrailType deleted successfully', item })
  }
}
