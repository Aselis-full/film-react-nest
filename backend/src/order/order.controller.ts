import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { OrderDto, OrderResultDto } from './dto/order.dto';
import { OrderService } from './order.service';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  createOrder(@Body() order: OrderDto): Promise<OrderResultDto> {
    return this.orderService.createOrder(order);
  }
}
