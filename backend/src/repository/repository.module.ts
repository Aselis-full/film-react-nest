import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppConfig } from '../app.config.provider';
import { Film } from './film.entity';
import { Schedule } from './schedule.entity';
import { AppRepository } from './app.repository';
import { FILMS_REPOSITORY } from './repository.constants';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: ['CONFIG'],
      useFactory: (config: AppConfig) => {
        if (config.database.driver !== 'postgres') {
          throw new Error('DATABASE_DRIVER must be postgres');
        }
        return {
          type: 'postgres',
          url: config.database.url,
          username: config.database.username,
          password: config.database.password,
          entities: [Film, Schedule],
          synchronize: false,
        };
      },
    }),
    TypeOrmModule.forFeature([Film, Schedule]),
  ],
  providers: [{ provide: FILMS_REPOSITORY, useClass: AppRepository }],
  exports: [FILMS_REPOSITORY],
})
export class RepositoryModule {}
