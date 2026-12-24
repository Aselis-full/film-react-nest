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
        const url = new URL(config.database.url);
        url.username = config.database.username;
        url.password = config.database.password;
        return {
          type: 'postgres',
          uuidExtension: 'pgcrypto',
          url: url.toString(),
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
