import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { FilmsController } from './films.controller';
import { FilmsService } from './films.service';

describe('FilmsController', () => {
  let controller: FilmsController;
  let moduleRef: TestingModule;
  const service = { findAll: jest.fn(), findSchedule: jest.fn() };
  beforeEach(async () => {
    jest.resetAllMocks();
    moduleRef = await Test.createTestingModule({
      controllers: [FilmsController],
      providers: [{ provide: FilmsService, useValue: service }],
    }).compile();
    controller = moduleRef.get(FilmsController);
  });
  afterEach(async () => {
    await moduleRef.close();
  });
  it('returns the catalogue supplied by the service', async () => {
    const result = { total: 0, items: [] };
    service.findAll.mockResolvedValue(result);
    await expect(controller.getFilms()).resolves.toEqual(result);
    expect(service.findAll).toHaveBeenCalledTimes(1);
  });
  it('passes the requested film ID and returns its schedule', async () => {
    const result = { total: 1, items: [{ id: 'session' }] };
    service.findSchedule.mockResolvedValue(result);
    await expect(controller.getSchedule('film')).resolves.toEqual(result);
    expect(service.findSchedule).toHaveBeenCalledWith('film');
  });
  it('propagates a missing film error', async () => {
    service.findSchedule.mockRejectedValue(new NotFoundException());
    await expect(controller.getSchedule('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
