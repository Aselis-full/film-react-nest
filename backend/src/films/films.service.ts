import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { FilmsRepository } from '../repository/films.repository';
import { FILMS_REPOSITORY } from '../repository/repository.constants';
import { FilmDto, FilmsListDto, ScheduleListDto } from './dto/films.dto';

@Injectable()
export class FilmsService {
  constructor(
    @Inject(FILMS_REPOSITORY) private readonly filmsRepository: FilmsRepository,
  ) {}

  async findAll(): Promise<FilmsListDto> {
    const films = await this.filmsRepository.findAll();
    const items: FilmDto[] = films.map((film) => ({
      id: film.id,
      rating: film.rating,
      director: film.director,
      tags: film.tags,
      title: film.title,
      about: film.about,
      description: film.description,
      image: film.image,
      cover: film.cover,
    }));
    return { total: items.length, items };
  }

  async findSchedule(filmId: string): Promise<ScheduleListDto> {
    const film = await this.filmsRepository.findById(filmId);
    if (!film) throw new NotFoundException('Фильм не найден');
    return { total: film.schedule.length, items: film.schedule };
  }
}
