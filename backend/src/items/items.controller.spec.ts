import { Test, TestingModule } from '@nestjs/testing';
import { ItemsController } from './items.controller';
import { ItemsService } from './items.service';

describe('ItemsController', () => {
  let controller: ItemsController;

  const mockItemsService = {
    getItems: jest.fn().mockResolvedValue([]),
    addItem: jest.fn().mockResolvedValue({ id: '1', name: 'Test', quantity: 1, bought: false }),
    toggleItem: jest.fn().mockResolvedValue({ success: true }),
    deleteItem: jest.fn().mockResolvedValue({ success: true }),
    clearBoughtItems: jest.fn().mockResolvedValue({ success: true }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ItemsController],
      providers: [
        {
          provide: ItemsService,
          useValue: mockItemsService,
        },
      ],
    }).compile();

    controller = module.get<ItemsController>(ItemsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should get items', async () => {
    const mockRequest = { userId: 'test-user' } as any;
    expect(await controller.getItems(mockRequest)).toEqual([]);
  });
});
