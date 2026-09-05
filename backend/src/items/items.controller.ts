import { Controller, Get, Post, Patch, Delete, Body, Param, Req } from '@nestjs/common';
import { ItemsService } from './items.service';
import { CreateItemDto } from './dto/create-item.dto';
import { AuthenticatedRequest } from '../auth.middleware';

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  async getItems(@Req() req: AuthenticatedRequest) {
    return this.itemsService.getItems(req.userId);
  }

  @Post()
  async addItem(
    @Req() req: AuthenticatedRequest,
    @Body() createItemDto: CreateItemDto,
  ) {
    return this.itemsService.addItem(req.userId, createItemDto);
  }

  @Patch(':id/toggle')
  async toggleBought(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.itemsService.toggleBought(req.userId, id);
  }

  @Delete('bought')
  async clearBought(@Req() req: AuthenticatedRequest) {
    return this.itemsService.clearBought(req.userId);
  }

  @Delete(':id')
  async deleteItem(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.itemsService.deleteItem(req.userId, id);
  }
}
