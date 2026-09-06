import { Test, TestingModule } from '@nestjs/testing';
import { ItemsService } from './items.service';
import * as admin from 'firebase-admin';

jest.mock('firebase-admin', () => ({
  apps: ['mockApp'],
  firestore: jest.fn().mockReturnValue({
    collection: jest.fn().mockReturnValue({
      where: jest.fn().mockReturnThis(),
      get: jest.fn().mockResolvedValue({ docs: [] }),
    }),
  }),
}));

describe('ItemsService', () => {
  let service: ItemsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ItemsService],
    }).compile();

    service = module.get<ItemsService>(ItemsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return empty list when no items exist', async () => {
    const items = await service.getItems('test-user');
    expect(items).toEqual([]);
  });
});
