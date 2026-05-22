import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CardsService } from './cards.service';
import type { CreateCardDto, UpdateCardDto } from './cards.service';

@Controller('api')
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Get('cards')
  findAll(@Query('boardId') boardId?: string, @Query('sort') sort?: string) {
    if (boardId) return this.cardsService.findByBoard(boardId, sort);
    return this.cardsService.findAllSorted(sort);
  }

  @Get('cards/:id')
  findOne(@Param('id') id: string) {
    return this.cardsService.findOne(id);
  }

  @Post('lists/:listId/cards')
  create(@Param('listId') listId: string, @Body() body: CreateCardDto) {
    return this.cardsService.create(listId, body);
  }

  @Patch('cards/:id')
  update(@Param('id') id: string, @Body() body: UpdateCardDto) {
    return this.cardsService.update(id, body);
  }

  @Patch('cards/:id/move')
  move(
    @Param('id') id: string,
    @Body() body: { listId: string; position: number },
  ) {
    return this.cardsService.move(id, body);
  }

  @Delete('cards/:id')
  remove(@Param('id') id: string) {
    return this.cardsService.remove(id);
  }
}
