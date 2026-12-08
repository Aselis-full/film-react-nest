import { Controller, Get, Param } from '@nestjs/common';
import { FilmsListDto, ScheduleListDto } from './dto/films.dto';
import { FilmsService } from './films.service';

@Controller('films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Get()
  getFilms(): Promise<FilmsListDto> {
    return this.filmsService.findAll();
  }

  @Get(':id/schedule')
  getSchedule(@Param('id') id: string): Promise<ScheduleListDto> {
    return this.filmsService.findSchedule(id);
  }
}
