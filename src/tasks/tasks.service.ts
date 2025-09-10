import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Prisma, TaskStatus } from '@prisma/client';

const transitions: Record<TaskStatus, TaskStatus[]> = {
  TODO: [TaskStatus.IN_PROGRESS],
  IN_PROGRESS: [TaskStatus.DONE],
  DONE: [],
};

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        userId,
        categoryId: dto.categoryId,
      },
    });
  }

  async findAll(userId: number, query: { page?: number; pageSize?: number; status?: TaskStatus; categoryId?: number; dueBefore?: string; search?: string }) {
    const page = Math.max(1, query.page || 1);
    const pageSize = Math.min(100, Math.max(1, query.pageSize || 10));
    const where: Prisma.TaskWhereInput = { userId };

    if (query.status) where.status = query.status;
    if (query.categoryId) where.categoryId = query.categoryId;
    if (query.dueBefore) where.dueDate = { lte: new Date(query.dueBefore) };
    if (query.search) where.OR = [{ title: { contains: query.search, mode: 'insensitive' } }, { description: { contains: query.search, mode: 'insensitive' } }];

    const [items, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.task.count({ where }),
    ]);
    return { page, pageSize, total, items };
  }

async findOne(userId: number, id: number) {
    const task = await this.prisma.task.findFirst({ where: { id, userId } });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async update(userId: number, id: number, dto: UpdateTaskDto) {
    const existing = await this.prisma.task.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundException('Task not found');

    if (dto.status && dto.status !== existing.status) {
      const nexts = transitions[existing.status];
      if (!nexts.includes(dto.status)) {
        throw new BadRequestException(
       `Invalid status transition: ${existing.status} → ${dto.status}`,
    );
    }
  }
}

  async remove(userId: number, id: number) {
    const existing = await this.prisma.task.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundException('Task not found');
    await this.prisma.task.delete({ where: { id } });
    return { deleted: true };
  }
}
