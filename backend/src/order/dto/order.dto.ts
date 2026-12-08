export class TicketDto {
  film: string;
  session: string;
  daytime?: string;
  row: number;
  seat: number;
  price?: number;
}

export class OrderDto {
  email: string;
  phone: string;
  tickets: TicketDto[];
}

export class BookedTicketDto extends TicketDto {
  id: string;
  daytime: string;
  price: number;
}

export class OrderResultDto {
  total: number;
  items: BookedTicketDto[];
}
