import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Model } from 'mongoose';
import { FilmEntity, ScheduleEntity } from './film.schema';
import { FILM_MODEL } from './repository.constants';

@Injectable()
export class FilmsRepository {
  constructor(
    @Inject(FILM_MODEL) private readonly filmModel: Model<FilmEntity>,
  ) {}

  async findAll(): Promise<FilmEntity[]> {
    return this.filmModel.find().lean().exec();
  }

  async findById(id: string): Promise<FilmEntity | null> {
    return this.filmModel.findOne({ id }).lean().exec();
  }

  async addTakenSeat(
    filmId: string,
    sessionId: string,
    seatKey: string,
  ): Promise<ScheduleEntity> {
    const updated = await this.filmModel
      .findOneAndUpdate(
        {
          id: filmId,
          schedule: { $elemMatch: { id: sessionId, taken: { $ne: seatKey } } },
        },
        { $addToSet: { 'schedule.$.taken': seatKey } },
        { new: true },
      )
      .lean()
      .exec();
    if (!updated) {
      throw new BadRequestException(
        'Фильм, сеанс или свободное место не найдены либо место уже занято',
      );
    }
    const session = updated.schedule.find((item) => item.id === sessionId);
    if (!session) throw new NotFoundException('Сеанс не найден');
    return session;
  }

  async removeTakenSeat(
    filmId: string,
    sessionId: string,
    seatKey: string,
  ): Promise<void> {
    await this.filmModel
      .updateOne(
        { id: filmId, 'schedule.id': sessionId },
        { $pull: { 'schedule.$.taken': seatKey } },
      )
      .exec();
  }
}
