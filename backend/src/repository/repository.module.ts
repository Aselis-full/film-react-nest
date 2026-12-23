import { Inject, Module, OnApplicationShutdown } from '@nestjs/common';
import { Connection, createConnection } from 'mongoose';
import { AppConfig } from '../app.config.provider';
import { filmSchema } from './film.schema';
import { FilmsRepository } from './films.repository';
import { DATABASE_CONNECTION, FILM_MODEL } from './repository.constants';

const connectionProvider = {
  provide: DATABASE_CONNECTION,
  inject: ['CONFIG'],
  useFactory: async (config: AppConfig): Promise<Connection> =>
    createConnection(config.database.url).asPromise(),
};

const filmModelProvider = {
  provide: FILM_MODEL,
  inject: [DATABASE_CONNECTION],
  useFactory: (connection: Connection) => connection.model('Film', filmSchema),
};

@Module({
  providers: [connectionProvider, filmModelProvider, FilmsRepository],
  exports: [FilmsRepository],
})
export class RepositoryModule implements OnApplicationShutdown {
  constructor(
    @Inject(DATABASE_CONNECTION) private readonly connection: Connection,
  ) {}

  async onApplicationShutdown(): Promise<void> {
    await this.connection.close();
  }
}
