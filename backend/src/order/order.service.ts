import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { FilmsRepository } from '../repository/films.repository';
import { FILMS_REPOSITORY } from '../repository/repository.constants';
import {
  BookedTicketDto,
  OrderDto,
  OrderResultDto,
  TicketDto,
} from './dto/order.dto';

interface ReservedSeat {
  film: string;
  session: string;
  key: string;
}

@Injectable()
export class OrderService {
  constructor(
    @Inject(FILMS_REPOSITORY) private readonly filmsRepository: FilmsRepository,
  ) {}

  async createOrder(order: OrderDto): Promise<OrderResultDto> {
    this.validateOrder(order);
    const reserved: ReservedSeat[] = [];
    const items: BookedTicketDto[] = [];

    try {
      for (const ticket of order.tickets) {
        const key = `${ticket.row}:${ticket.seat}`;
        const session = await this.filmsRepository.addTakenSeat(
          ticket.film,
          ticket.session,
          key,
        );
        if (!session) {
          throw new BadRequestException(
            'Фильм, сеанс или свободное место не найдены либо место уже занято',
          );
        }
        if (
          ticket.row < 1 ||
          ticket.row > session.rows ||
          ticket.seat < 1 ||
          ticket.seat > session.seats
        ) {
          await this.filmsRepository.removeTakenSeat(
            ticket.film,
            ticket.session,
            key,
          );
          throw new BadRequestException('Указано несуществующее место');
        }

        reserved.push({ film: ticket.film, session: ticket.session, key });
        items.push({
          id: randomUUID(),
          film: ticket.film,
          session: ticket.session,
          daytime: session.daytime,
          row: ticket.row,
          seat: ticket.seat,
          price: session.price,
        });
      }
    } catch (error) {
      await Promise.all(
        reserved.map((seat) =>
          this.filmsRepository.removeTakenSeat(
            seat.film,
            seat.session,
            seat.key,
          ),
        ),
      );
      throw error;
    }
    return { total: items.length, items };
  }

  private validateOrder(order: OrderDto): void {
    if (!order || typeof order !== 'object') {
      throw new BadRequestException('Не переданы данные заказа');
    }
    if (!order.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(order.email)) {
      throw new BadRequestException('Некорректный email');
    }
    if (!order.phone || !/^[0-9+()\-\s]{11,25}$/.test(order.phone)) {
      throw new BadRequestException('Некорректный телефон');
    }
    if (!Array.isArray(order.tickets) || order.tickets.length === 0) {
      throw new BadRequestException('Список билетов не может быть пустым');
    }

    const keys = new Set<string>();
    order.tickets.forEach((ticket: TicketDto) => {
      if (
        !ticket ||
        typeof ticket.film !== 'string' ||
        typeof ticket.session !== 'string' ||
        !Number.isInteger(ticket.row) ||
        !Number.isInteger(ticket.seat)
      ) {
        throw new BadRequestException('Некорректные данные билета');
      }
      const key = `${ticket.film}:${ticket.session}:${ticket.row}:${ticket.seat}`;
      if (keys.has(key)) {
        throw new BadRequestException('Одно место нельзя забронировать дважды');
      }
      keys.add(key);
    });
  }
}
