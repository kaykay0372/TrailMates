import { Request, Response } from 'express'
import { source } from '../data-source'
import { Country } from '../database/entities/Country'
import { Continent } from '../database/entities/Continent'
import { ParsedQs } from 'qs'

const Rep = source.getRepository(Country)

export class CountryController {
  static async all() {
    return await Rep.find()
  }

  static async findOrCreate(details: { name: string; code: string }, continent?: number | null) {
    console.log(details, '--country details ')
    /* check if country exists */
    let item = await Rep.findOneBy({
      name: details.name,
      short_name: details.code
    })
    if (item instanceof Country) return item

    item = new Country()
    item.name = details.name
    item.short_name = details.code

    if (continent) item.continent = await source.manager.getRepository(Continent).findOneBy({ id: continent })
    Rep.create(item)
    await Rep.insert(item)
    return item
  }

  static async selectNames(query: ParsedQs | null) {
    const qb = Rep.createQueryBuilder('country').select('country.id', 'id').addSelect('country.name', 'text')

    if (query) {
      if (query.q) qb.where('country.name like :q', { q: '%' + query.q + '%' })
    }
    return await qb.orderBy('name', 'ASC').getRawMany()
  }

  static async serialize(query: any = null) {
    const qb = Rep.createQueryBuilder('country')
      .leftJoin('country.continent', 'continent')
      .select('country.id', 'id')
      .addSelect('country.name', 'name')
      .addSelect('continent.id', 'continent')

    if (query) {
      if (query.q) qb.where('country.name like :q', { q: '%' + query.q + '%' })
    }
    return await qb.orderBy('name', 'ASC').getRawMany()
  }

  static async renderAll(req: Request, res: Response) {
    const items = await Rep.find()
    return res.status(200).json({
      data: items
    })
  }

  static async create(req: Request, res: Response) {
    const { name } = req.body
    const item = new Country()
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
