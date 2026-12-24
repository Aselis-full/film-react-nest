import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Film } from './film.entity';
import { Schedule } from './schedule.entity';
import {
  FilmRecord,
  FilmsRepository,
  ScheduleRecord,
} from './films.repository';

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class AppRepository implements FilmsRepository {
  constructor(
    @InjectRepository(Film) private readonly films: Repository<Film>,
    @InjectRepository(Schedule)
    private readonly schedules: Repository<Schedule>,
  ) {}

  async findAll(): Promise<FilmRecord[]> {
    const films = await this.films.find({ relations: { schedule: true } });
    return films.map((film) => this.toFilmRecord(film));
  }

  async findById(id: string): Promise<FilmRecord | null> {
    if (!uuid.test(id)) return null;
    const film = await this.films.findOne({
      where: { id },
      relations: { schedule: true },
    });
    return film ? this.toFilmRecord(film) : null;
  }

  async addTakenSeat(
    filmId: string,
    sessionId: string,
    seatKey: string,
  ): Promise<ScheduleRecord | null> {
    if (!uuid.test(filmId) || !uuid.test(sessionId)) return null;
    return this.schedules.manager.transaction(async (manager) => {
      const schedules = manager.getRepository(Schedule);
      const result = await schedules
        .createQueryBuilder()
        .update(Schedule)
        .set({
          taken: () =>
            "array_to_string(array_append(string_to_array(\"taken\", ','), :seatKey), ',')",
        })
        .where('"filmId" = :filmId AND "id" = :sessionId')
        .andWhere('NOT (:seatKey = ANY(string_to_array("taken", \',\')))')
        .setParameters({ filmId, sessionId, seatKey })
        .execute();
      if (!result.affected) return null;
      const session = await schedules.findOneBy({ id: sessionId, filmId });
      return session ? this.toScheduleRecord(session) : null;
    });
  }

  async removeTakenSeat(
    filmId: string,
    sessionId: string,
    seatKey: string,
  ): Promise<void> {
    if (!uuid.test(filmId) || !uuid.test(sessionId)) return;
    await this.schedules
      .createQueryBuilder()
      .update(Schedule)
      .set({
        taken: () =>
          "array_to_string(array_remove(string_to_array(\"taken\", ','), :seatKey), ',')",
      })
      .where('"filmId" = :filmId AND "id" = :sessionId')
      .setParameters({ filmId, sessionId, seatKey })
      .execute();
  }

  private toFilmRecord(film: Film): FilmRecord {
    return {
      ...film,
      schedule: film.schedule.map((session) => this.toScheduleRecord(session)),
    };
  }

  private toScheduleRecord(session: Schedule): ScheduleRecord {
    const { id, daytime, hall, rows, seats, price, taken } = session;
    return { id, daytime, hall, rows, seats, price, taken };
  }
}
