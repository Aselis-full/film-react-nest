import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  let controller: OrderController;
  let moduleRef: TestingModule;
  const service = { createOrder: jest.fn() };
  const order = {
    email: 'test@example.com',
    phone: '+79991234567',
    tickets: [{ film: 'film', session: 'session', row: 1, seat: 2 }],
  };
  beforeEach(async () => {
    jest.resetAllMocks();
    moduleRef = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: service }],
    }).compile();
    controller = moduleRef.get(OrderController);
  });
  afterEach(async () => {
    await moduleRef.close();
  });
  it('passes the order to the service and returns booked tickets', async () => {
    const result = { total: 1, items: [{ id: 'ticket' }] };
    service.createOrder.mockResolvedValue(result);
    await expect(controller.createOrder(order)).resolves.toEqual(result);
    expect(service.createOrder).toHaveBeenCalledWith(order);
  });
  it('propagates the error for unavailable seats', async () => {
    service.createOrder.mockRejectedValue(new BadRequestException());
    await expect(controller.createOrder(order)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
