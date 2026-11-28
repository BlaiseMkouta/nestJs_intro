import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CreateTodoDto } from './dtos/todo.dto.js';
import { TodoService } from './todo.service.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';

@Controller('todo')
export class TodoController {
  constructor(private readonly todoService: TodoService) {}

  @Post()
  @UseGuards(AuthGuard)
  createTodo(@Body() data: CreateTodoDto) {
    return this.todoService.createTodo(data);
  }

  @Patch(':id')
  updateTodo(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: Partial<CreateTodoDto>,
  ) {
    return this.todoService.updateTodo(id, data);
  }
}
