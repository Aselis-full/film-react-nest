import { Film } from './film.entity';
import { Schedule } from './schedule.entity';

export type ScheduleRecord = Omit<Schedule, 'filmId' | 'film'>;
export type FilmRecord = Omit<Film, 'schedule'> & {
  schedule: ScheduleRecord[];
};

export interface FilmsRepository {
  findAll(): Promise<FilmRecord[]>;
  findById(id: string): Promise<FilmRecord | null>;
  addTakenSeat(
    filmId: string,
    sessionId: string,
    seatKey: string,
  ): Promise<ScheduleRecord | null>;
  removeTakenSeat(
    filmId: string,
    sessionId: string,
    seatKey: string,
  ): Promise<void>;
}
