import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTodoDto } from './dtos/todo.dto.js';
import { PrismaService } from '../../database/prisma.service.js';

@Injectable()
export class TodoService {
  constructor(private readonly prisma: PrismaService) {}

  async createTodo(data: CreateTodoDto) {
    const todo = await this.prisma.todo.findFirst({
      where: { title: data.title },
    });

    if (todo) {
      throw new ConflictException('todo with this name already exist');
    }

    const newTodo = await this.prisma.todo.create({
      data,
    });

    return newTodo;
  }

  async updateTodo(id: string, data: Partial<CreateTodoDto>) {
    const existingTodo = await this.prisma.todo.findFirst({
      where: { id },
    });

    if (!existingTodo) {
      throw new NotFoundException('todo not found');
    }

    const todo = await this.prisma.todo.update({
      where: { id },
      data,
    });

    return todo;
  }
}
