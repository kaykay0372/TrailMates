import { Request, Response } from 'express'
import { source } from '../data-source'
import { City } from '../database/entities/City'
import { Region } from '../database/entities/Region'
import { RegionController } from './RegionController'

const Rep = source.getRepository(City)

export class CityController {
  static async all() {
    return await Rep.find()
  }

  static async findOrCreateFromPoint(point: { county: string; country: any; country_code: any; city: string }) {
    console.log(point, '--point data for city')
    /* check if county/region exists */
    const r = await RegionController.findOrCreate(point.county, {
      name: point.country,
      short_name: point.country_code
    })
    /* return the city if already exists */
    let item = await Rep.findOneBy({
      name: point.city,
      region: r
    })
    if (item instanceof City) return item

    item = new City()
    item.name = point.city
    if (r instanceof Region) item.region = r
    Rep.create(item)
    await Rep.insert(item)
    return item
  }

  static async selectNames(req: Request) {
    const qb = Rep.createQueryBuilder('city')
      .leftJoin('city.region', 'region')
      .select('city.id', 'id')
      .addSelect('city.name', 'text')

    console.log(req.params.region)
    if (req.query && req.query.q) qb.where('city.name like :q', { q: '%' + req.query.q + '%' })

    if (req.params.region) qb.andWhere('region.id = :re', { re: req.params.region })

    return await qb.orderBy('city.name', 'ASC').getRawMany()
  }

  static async renderAll(req: Request, res: Response) {
    const items = await Rep.find()
    return res.status(200).json({
      data: items
    })
  }

  static async create(req: Request, res: Response) {
    const { name } = req.body
    const item = new City()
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
