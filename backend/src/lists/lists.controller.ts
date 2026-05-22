import { Body, Controller, Delete, Param, Patch, Post } from '@nestjs/common';
import { ListsService } from './lists.service';

@Controller('api')
export class ListsController {
  constructor(private readonly listsService: ListsService) {}

  @Post('boards/:boardId/lists')
  create(
    @Param('boardId') boardId: string,
    @Body() body: { title: string },
  ) {
    return this.listsService.create(boardId, body.title);
  }

  @Patch('lists/:id')
  update(@Param('id') id: string, @Body() body: { title?: string }) {
    return this.listsService.update(id, body);
  }

  @Patch('boards/:boardId/lists/reorder')
  reorder(
    @Param('boardId') boardId: string,
    @Body() body: { listIds: string[] },
  ) {
    return this.listsService.reorder(boardId, body.listIds);
  }

  @Delete('lists/:id')
  remove(@Param('id') id: string) {
    return this.listsService.remove(id);
  }
}
