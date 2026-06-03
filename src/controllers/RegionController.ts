import { Request, Response } from 'express'
import { source } from '../data-source'
import { Region } from '../database/entities/Region'
import { Country } from '../database/entities/Country'
import { CountryController } from './CountryController'

const Rep = source.getRepository(Region)

export class RegionController {
  static async all() {
    return await Rep.find()
  }

  static async findOrCreate(name: string, countryDetails: any) {
    /* check if country exists */
    const country = await CountryController.findOrCreate(countryDetails)
    console.log(countryDetails, '--- found country for region: ', country)

    /* return if already exists */
    let item = await Rep.findOneBy({
      name: name,
      country: country
    })
    if (item instanceof Region) return item

    /* create new */
    item = new Region()
    item.name = name
    if (country instanceof Country) item.country = country

    Rep.create(item)
    await Rep.insert(item)
    return item
  }

  static async selectNames(req: any | null) {
    const qb = Rep.createQueryBuilder('region')
      .leftJoin('region.country', 'country')
      .select('region.id', 'id')
      .addSelect('region.name', 'text')

    if (req.query && req.query.q) qb.where('region.name like :q', { q: '%' + req.query.q + '%' })

    if (req.params.country) qb.andWhere('country.id = :co', { co: req.params.country })

    return await qb.orderBy('region.name', 'ASC').getRawMany()
  }

  static async serialize(req: any | null) {
    const qb = Rep.createQueryBuilder('region')
      .leftJoin('region.country', 'country')
      .select('region.id', 'id')
      .addSelect('region.name', 'name')
      .addSelect('country.id', 'country')

    if (req.query && req.query.q) qb.where('region.name like :q', { q: '%' + req.query.q + '%' })

    if (req.params.country) qb.andWhere('country.id = :co', { co: req.params.country })

    return await qb.orderBy('region.name', 'ASC').getRawMany()
  }

  static async renderAll(req: Request, res: Response) {
    const items = await Rep.find()
    return res.status(200).json({
      data: items
    })
  }

  static async create(req: Request, res: Response) {
    const { name } = req.body
    const item = new Region()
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
